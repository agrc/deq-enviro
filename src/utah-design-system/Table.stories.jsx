import { expect } from 'storybook/test';
import queryLayerResult from '../../tests/fixtures/queryLayerResult.json';
import Table from './Table';

export default {
  title: 'Utah Design System/Table',
  component: Table,
};

const Template = (args) => <Table {...args} caption="test caption" />;
const columns = [
  {
    accessorKey: 'OBJECTID',
  },
  {
    accessorKey: 'DERRID',
  },
  {
    accessorKey: 'SITENAME',
  },
  {
    accessorKey: 'SITEADDRES',
  },
  {
    accessorKey: 'SITECITY',
  },
  {
    accessorKey: 'SITEDESC',
  },
];

export const Default = Template.bind({});
Default.args = {
  columns,
  data: queryLayerResult.features.map((feature) => feature.attributes),
  initialState: {
    columnVisibility: {
      OBJECTID: false,
    },
  },
};

export const Scrollable = Template.bind({});
Scrollable.args = {
  columns,
  data: new Array(1000).fill(queryLayerResult.features[0].attributes),
  initialState: {
    columnVisibility: {
      OBJECTID: false,
    },
  },
  className: 'h-64',
};

export const VirtualizedRows = {
  args: {
    caption: 'Virtualized rows',
    className: 'h-64',
    columns: [{ accessorKey: 'name', header: 'Name' }],
    data: Array.from({ length: 1000 }, (_, index) => ({
      name: `Site ${index + 1}`,
    })),
  },
  render: (args) => <Table {...args} />,
};

export const Empty = {
  args: {
    caption: 'Empty table',
    className: 'h-64',
    columns: [{ accessorKey: 'name', header: 'Name' }],
    data: [],
  },
  render: (args) => <Table {...args} />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('columnheader', { name: /Name/ }),
    ).toBeVisible();
    await expect(canvas.queryByRole('cell')).toBeNull();
  },
};

export const DefaultSort = Template.bind({});
DefaultSort.args = {
  columns,
  data: queryLayerResult.features.map((feature) => feature.attributes),
  initialState: {
    columnVisibility: {
      OBJECTID: false,
    },
    sorting: [{ id: 'DERRID', desc: false }],
  },
};

export const CustomColumnSizing = Template.bind({});
CustomColumnSizing.args = {
  columns: [
    {
      accessorKey: 'size of 80',
      size: 80,
    },
    ...columns,
  ],
  data: queryLayerResult.features.map((feature) => feature.attributes),
  initialState: {
    columnVisibility: {
      OBJECTID: false,
    },
    sorting: [{ id: 'DERRID', desc: false }],
  },
};

export const SortingAndVisibility = {
  args: {
    caption: 'Sorting and visibility',
    className: 'h-64',
    columns: [
      { accessorKey: 'id', header: 'ID' },
      { accessorKey: 'name', header: 'Name' },
    ],
    data: [
      { id: 1, name: 'Site 2' },
      { id: 2, name: 'Site 10' },
      { id: 3, name: 'Site 1' },
    ],
    initialState: {
      columnVisibility: { id: false },
      sorting: [{ id: 'name', desc: false }],
    },
  },
  render: (args) => <Table {...args} />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('columnheader', { name: 'ID' })).toBeNull();
    const header = canvas.getByRole('columnheader', { name: /Name/ });
    const resizeHandle = canvas.getByRole('button', { name: 'Resize column' });
    await expect(resizeHandle).toBeVisible();
    await expect(canvas.getAllByRole('row')[1]).toHaveTextContent('Site 1');
    await expect(canvas.getAllByRole('row')[3]).toHaveTextContent('Site 10');
    await userEvent.click(canvas.getByText('Name'));
    await expect(canvas.getAllByRole('row')[1]).toHaveTextContent('Site 10');
    await expect(canvas.getAllByRole('row')[3]).toHaveTextContent('Site 1');
    const { x, y } = resizeHandle.getBoundingClientRect();
    await userEvent.pointer([
      {
        keys: '[MouseLeft>]',
        target: resizeHandle,
        coords: { clientX: x, clientY: y },
      },
      { target: header, coords: { clientX: x + 60, clientY: y } },
      { keys: '[/MouseLeft]', target: header },
    ]);
    await expect(header.style.width).toBe('210px');
  },
};
