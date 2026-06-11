import { GraphNode, GraphEdge } from '../types';

export interface DijkstraResult {
  path: string[];
  distance: number;
}

export function findShortestPath(
  nodes: GraphNode[],
  edges: GraphEdge[],
  startNodeId: string,
  endNodeId: string
): DijkstraResult {
  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  const unvisited = new Set<string>();

  // Initialize
  nodes.forEach((node) => {
    distances[node.id] = Infinity;
    previous[node.id] = null;
    unvisited.add(node.id);
  });

  distances[startNodeId] = 0;

  while (unvisited.size > 0) {
    // Locate node with min distance
    let currentNodeId: string | null = null;
    let minDistance = Infinity;

    unvisited.forEach((nodeId) => {
      if (distances[nodeId] < minDistance) {
        minDistance = distances[nodeId];
        currentNodeId = nodeId;
      }
    });

    if (currentNodeId === null || currentNodeId === endNodeId || minDistance === Infinity) {
      break; // Destination reached or disconnected
    }

    unvisited.delete(currentNodeId);

    // Filter edges from currentNode
    const neighbors = edges.filter(
      (edge) => edge.from === currentNodeId || edge.to === currentNodeId
    );

    for (const edge of neighbors) {
      const neighborId = edge.from === currentNodeId ? edge.to : edge.from;
      if (!unvisited.has(neighborId)) continue;

      const alt = distances[currentNodeId] + edge.weight;
      if (alt < distances[neighborId]) {
        distances[neighborId] = alt;
        previous[neighborId] = currentNodeId;
      }
    }
  }

  // Construct shortest path
  const path: string[] = [];
  let u: string | null = endNodeId;

  if (previous[u] !== null || u === startNodeId) {
    while (u !== null) {
      path.unshift(u);
      u = previous[u];
    }
  }

  return {
    path,
    distance: distances[endNodeId] === Infinity ? 0 : distances[endNodeId],
  };
}
