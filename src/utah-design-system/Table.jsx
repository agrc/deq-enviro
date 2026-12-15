import {
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createSortedRowModel,
  flexRender,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import PropTypes from 'prop-types';
import { forwardRef, useRef, useState } from 'react';
import { twJoin, twMerge } from 'tailwind-merge';

const features = tableFeatures({
  columnSizingFeature,
  columnResizingFeature,
  columnVisibilityFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
});

/** InnerTable */
function InnerTable(
  { columns, data, className, caption, ...props },
  forwardedRef,
) {
  const [sorting, setSorting] = useState(props?.initialState?.sorting ?? []);
  const { getHeaderGroups, getRowModel } = useTable({
    features,
    columns,
    data,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    ...props,
  });

  const parentRef = useRef();
  const { rows } = getRowModel();
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
    overscan: 10,
  });

  // Ref: https://tanstack.com/table/v8/docs/examples/react/virtualized-rows
  const virtualRows = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();
  const paddingTop = virtualRows.length > 0 ? virtualRows?.[0]?.start || 0 : 0;
  const paddingBottom =
    virtualRows.length > 0
      ? totalSize - (virtualRows?.[virtualRows.length - 1]?.end || 0)
      : 0;

  return (
    <div
      ref={forwardedRef}
      className={twMerge(
        'relative flex flex-col border-b border-b-slate-300',
        className,
      )}
    >
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div className="h-full overflow-y-auto" ref={parentRef} tabIndex={0}>
        <table className="w-full table-fixed border-collapse">
          <caption className="sr-only">{caption}</caption>
          <thead
            className={twJoin(
              'sticky top-0 bg-white',
              'after:absolute after:bottom-0 after:left-0 after:w-full after:border-b after:border-b-slate-300 after:content-[""]',
            )}
          >
            {getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="relative p-2 text-left"
                    style={{ width: header.getSize() }}
                  >
                    {header.isPlaceholder ? null : (
                      // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
                      <div
                        className={twJoin(
                          header.column.getCanSort() &&
                            'flex cursor-pointer items-center justify-between select-none',
                          header.column.getIsSorted() &&
                            'before:content=[""] text-primary before:bg-primary before:absolute before:-bottom-1 before:left-0 before:z-10 before:block before:h-2 before:w-full before:rounded-full',
                        )}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        {{
                          asc: (
                            <ChevronUpIcon
                              className="mr-1 size-5"
                              aria-label="sorted ascending"
                            />
                          ),
                          desc: (
                            <ChevronDownIcon
                              className="mr-1 size-5"
                              aria-label="sorted descending"
                            />
                          ),
                        }[header.column.getIsSorted()] ?? null}
                        <button
                          onMouseDown={header.getResizeHandler()}
                          onTouchStart={header.getResizeHandler()}
                          className="user-select-none absolute top-0 right-0 h-full w-1.5 cursor-col-resize touch-none hover:bg-slate-200"
                          tabIndex={0}
                          aria-label="Resize column"
                        />
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {paddingTop > 0 && (
              <tr>
                <td style={{ height: `${paddingTop}px` }} />
              </tr>
            )}
            {virtualRows.map((virtualRow) => {
              const row = rows[virtualRow.index];

              return (
                <tr
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={rowVirtualizer.measureElement}
                  className={twJoin(
                    'group/row border-y border-y-slate-300',
                    // using the even pseudo-class doesn't work since the virtualizer is always changing the rendered rows
                    virtualRow.index % 2 ? 'bg-white' : 'bg-slate-100',
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="truncate p-2"
                      // @ts-expect-error - Type checking bypass needed
                      title={cell.getValue()}
                      style={{ width: cell.column.getSize() }}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
            {paddingBottom > 0 && (
              <tr>
                <td style={{ height: `${paddingBottom}px` }} />
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const Table = forwardRef(InnerTable);

InnerTable.propTypes = {
  columns: PropTypes.array.isRequired,
  data: PropTypes.array.isRequired,
  className: PropTypes.string,
  caption: PropTypes.string.isRequired,
  initialState: PropTypes.shape({
    sorting: PropTypes.array,
  }),
};

Table.propTypes = {
  columns: PropTypes.array.isRequired,
  data: PropTypes.array.isRequired,
  className: PropTypes.string,
  caption: PropTypes.string.isRequired,
  initialState: PropTypes.shape({
    sorting: PropTypes.array,
  }),
};

export default Table;
