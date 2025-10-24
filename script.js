const canvas = document.getElementById('graphCanvas');
const ctx = canvas.getContext('2d');
const info = document.getElementById('centrality-info');
const NODE_RADIUS = 12;

/**
 * Helper function to get a CSS variable value
 */
function getCssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/**
 * Generates a random graph, calculates degree centrality, and draws it.
 */
function generateGraph() {
    const N = parseInt(document.getElementById('nodeCount').value);
    
    if (isNaN(N) || N < 3 || N > 50) {
        alert("Please enter a number of nodes between 3 and 50.");
        return;
    }

    // 1. Create Graph Data (Adjacency List and Node Positions)
    const graph = createRandomGraph(N);
    
    // 2. Calculate Centrality
    const centrality = calculateDegreeCentrality(graph.adjList);
    
    // 3. Find Dominant Nodes (Top 3 by Degree)
    const sortedNodes = Object.entries(centrality)
        .sort(([, a], [, b]) => b.degree - a.degree);
    
    const dominantNodes = sortedNodes.slice(0, Math.min(3, N)).map(([id]) => parseInt(id));

    // 4. Draw the Graph
    drawGraph(graph, dominantNodes);
    
    // 5. Update Info Text (Only Dominant Nodes)
    const dominantNodesList = dominantNodes.map(id => `Node ${id}`).join(', ');
    info.innerHTML = `Dominant Nodes : ${dominantNodesList}`;
}

/**
 * Creates a graph with random edges and circular layout positions.
 */
function createRandomGraph(N) {
    const adjList = {};
    const positions = {};
    const edgeProbability = 0.2; 

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) * 0.8;

    // Initialize nodes and calculate positions (circular layout)
    for (let i = 0; i < N; i++) {
        adjList[i] = [];
        const angle = (i / N) * 2 * Math.PI;
        positions[i] = {
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
        };
    }

    // Create random edges (Erdős–Rényi-like model)
    for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
            if (Math.random() < edgeProbability) {
                adjList[i].push(j);
                adjList[j].push(i);
            }
        }
    }
    
    return { adjList, positions };
}

/**
 * Calculates the degree centrality for each node.
 */
function calculateDegreeCentrality(adjList) {
    const centrality = {};
    for (const node in adjList) {
        centrality[node] = {
            degree: adjList[node].length
        };
    }
    return centrality;
}

/**
 * Draws the graph on the canvas.
 */
function drawGraph(graph, dominantNodes) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const { adjList, positions } = graph;

    // 1. Draw Edges
    ctx.strokeStyle = '#555555'; // Medium grey for edges on a dark background
    ctx.lineWidth = 1.5;
    for (const u in adjList) {
        const posU = positions[u];
        for (const v of adjList[u]) {
            // Only draw edge once (u to v where u < v)
            if (parseInt(u) < v) {
                const posV = positions[v];
                ctx.beginPath();
                ctx.moveTo(posU.x, posU.y);
                ctx.lineTo(posV.x, posV.y);
                ctx.stroke();
            }
        }
    }

    // 2. Draw Nodes and Labels
    ctx.font = '10px "Open Sans"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    for (const node in positions) {
        const nodeId = parseInt(node);
        const pos = positions[node];
        const isDominant = dominantNodes.includes(nodeId);
        
        // Node Circle
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, NODE_RADIUS, 0, 2 * Math.PI);
        ctx.fillStyle = isDominant ? getCssVar('--node-dominant') : getCssVar('--node-default');
        ctx.fill();
        ctx.strokeStyle = getCssVar('--text-light');
        ctx.lineWidth = isDominant ? 2 : 1;
        ctx.stroke();

        // Node Label (ID)
        ctx.fillStyle = isDominant ? getCssVar('--bg-dark-end') : getCssVar('--text-light');
        ctx.fillText(node, pos.x, pos.y);
    }
}

// Initial graph generation on load
document.addEventListener('DOMContentLoaded', generateGraph);