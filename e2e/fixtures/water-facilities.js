const spatialReference = { wkid: 102100, latestWkid: 3857 };
const fields = [
  { name: 'OBJECTID', alias: 'OBJECTID', type: 'esriFieldTypeOID' },
  ...['SYSFACID', 'FACNAME', 'SYSNUMBER', 'SYSNAME', 'FACTYPEDESC'].map(
    (name) => ({ name, alias: name, type: 'esriFieldTypeString', length: 255 }),
  ),
];

export const extent = {
  xmin: -12469000,
  ymin: 5084900,
  xmax: -12468800,
  ymax: 5085100,
  spatialReference,
};

export const layer = {
  currentVersion: 11.2,
  id: 0,
  name: 'Public Water System Facilities',
  type: 'Feature Layer',
  geometryType: 'esriGeometryPoint',
  objectIdField: 'OBJECTID',
  objectIdFieldName: 'OBJECTID',
  fields,
  extent,
  fullExtent: extent,
  spatialReference,
  maxRecordCount: 2000,
  capabilities: 'Query',
  supportedQueryFormats: 'JSON',
  supportedExportFormats: 'csv,shapefile,filegdb',
  advancedQueryCapabilities: { supportsPagination: true },
  drawingInfo: {
    renderer: {
      type: 'simple',
      symbol: {
        type: 'esriSMS',
        style: 'esriSMSCircle',
        color: [0, 100, 200, 255],
        size: 8,
        outline: {
          type: 'esriSLS',
          style: 'esriSLSSolid',
          color: [0, 0, 0, 255],
          width: 1,
        },
      },
    },
  },
};

export const features = {
  objectIdFieldName: 'OBJECTID',
  geometryType: 'esriGeometryPoint',
  spatialReference,
  fields,
  features: [
    {
      attributes: {
        OBJECTID: 1,
        SYSFACID: 'TEST-001',
        FACNAME: 'Example Spring',
        SYSNUMBER: 'UT0001',
        SYSNAME: 'Example Water',
        FACTYPEDESC: 'Spring',
      },
      geometry: { x: -12468900, y: 5085000 },
    },
  ],
};
