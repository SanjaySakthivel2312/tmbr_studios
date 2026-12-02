// Simplified GeoJSON geometry representing world continents and land boundaries
export interface GeoJSONPolygon {
  type: "Polygon" | "MultiPolygon";
  coordinates: number[][][] | number[][][][];
}

export interface GeoJSONFeature {
  type: "Feature";
  properties: {
    name: string;
    code?: string;
  };
  geometry: GeoJSONPolygon;
}

export interface GeoJSONData {
  type: "FeatureCollection";
  features: GeoJSONFeature[];
}

// Compact polygon contours for world continents (North America, South America, Europe, Africa, Asia, Australia, Japan, UK)
export const WORLD_GEOJSON: GeoJSONData = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "North America" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [-168, 65], [-160, 71], [-140, 70], [-125, 75], [-100, 73], [-85, 76],
            [-70, 70], [-60, 55], [-55, 47], [-65, 44], [-75, 35], [-80, 25],
            [-81, 25], [-85, 30], [-97, 26], [-105, 20], [-95, 16], [-84, 10],
            [-77, 8], [-80, 15], [-90, 16], [-105, 22], [-117, 32], [-124, 38],
            [-125, 49], [-130, 55], [-140, 60], [-165, 60], [-168, 65]
          ]
        ]
      }
    },
    {
      type: "Feature",
      properties: { name: "South America" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [-77, 8], [-72, 11], [-62, 10], [-50, 0], [-35, -5], [-35, -12],
            [-40, -22], [-50, -30], [-58, -38], [-65, -45], [-68, -55], [-75, -50],
            [-74, -40], [-71, -30], [-76, -18], [-81, -5], [-77, 8]
          ]
        ]
      }
    },
    {
      type: "Feature",
      properties: { name: "Europe" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [-10, 36], [-9, 43], [0, 44], [-5, 48], [2, 51], [8, 54],
            [12, 57], [22, 60], [28, 70], [35, 69], [40, 65], [35, 55],
            [30, 46], [28, 41], [22, 38], [15, 38], [5, 43], [-5, 36], [-10, 36]
          ]
        ]
      }
    },
    {
      type: "Feature",
      properties: { name: "United Kingdom" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [-5, 50], [-1, 51], [1.5, 52.5], [0, 54], [-2, 58], [-5, 58],
            [-5.5, 55], [-3, 53], [-5, 50]
          ]
        ]
      }
    },
    {
      type: "Feature",
      properties: { name: "Africa" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [-17, 32], [-5, 36], [10, 37], [25, 32], [32, 31], [35, 27],
            [43, 12], [51, 12], [42, -5], [40, -15], [35, -25], [26, -34],
            [18, -34], [12, -20], [10, -5], [2, 5], [-12, 5], [-17, 15],
            [-17, 32]
          ]
        ]
      }
    },
    {
      type: "Feature",
      properties: { name: "Asia" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [35, 69], [55, 70], [80, 73], [110, 75], [140, 72], [170, 66],
            [178, 65], [160, 55], [142, 50], [130, 42], [122, 32], [118, 22],
            [108, 14], [102, 3], [98, 10], [90, 22], [80, 16], [78, 8],
            [72, 20], [60, 25], [52, 26], [43, 12], [35, 27], [35, 40],
            [48, 42], [52, 50], [58, 60], [35, 69]
          ]
        ]
      }
    },
    {
      type: "Feature",
      properties: { name: "Japan" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [130, 32], [133, 34], [136, 35], [141, 38], [142, 43], [145, 44],
            [141, 44], [139, 40], [135, 36], [131, 33], [130, 32]
          ]
        ]
      }
    },
    {
      type: "Feature",
      properties: { name: "Australia" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [114, -22], [120, -15], [130, -12], [136, -12], [142, -11], [146, -18],
            [153, -28], [150, -37], [140, -38], [130, -32], [115, -35], [113, -28],
            [114, -22]
          ]
        ]
      }
    },
    {
      type: "Feature",
      properties: { name: "Scandinavia" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [5, 58], [10, 58], [12, 56], [18, 59], [24, 65], [28, 70],
            [22, 71], [15, 68], [8, 63], [5, 58]
          ]
        ]
      }
    }
  ]
};

