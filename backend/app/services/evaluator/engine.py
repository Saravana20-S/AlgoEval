


from typing import Dict, Any, List
from collections import Counter
import networkx as nx

class EvaluationEngine:
    @staticmethod
    def evaluate(ulr_data: Dict[str, Any], rubric: Dict[str, Any]) -> Dict[str, Any]:
        # Extract Graph Data
        logic_map = ulr_data.get("logic_map", {})
        nodes = logic_map.get("nodes", [])
        edges = logic_map.get("edges", [])
        
        # 1. Prepare Node Data for Analysis
        type_counts = Counter([n.get("type", "UNKNOWN") for n in nodes])
        
        # 2. Build Mathematical Graph (NetworkX)
        # This converts the student's JSON into a Directed Graph (DiGraph)
        G = nx.DiGraph()
        for edge in edges:
            # edge is expected to be [source_id, target_id] or {"from": id, "to": id}
            if isinstance(edge, list) and len(edge) == 2:
                G.add_edge(edge[0], edge[1])
            elif isinstance(edge, dict):
                G.add_edge(edge.get("from"), edge.get("to"))

        results = []
        total_earned = 0
        
        # --- Original Logic: Criteria Check ---
        for criterion in rubric["criteria"]:
            is_passed = False
            
            # Case 1: Required Type Existence
            if "required_type" in criterion:
                if type_counts[criterion["required_type"]] > 0:
                    is_passed = True
            
            # Case 2: Minimum Total Complexity (Node Count)
            elif "min_nodes" in criterion:
                if len(nodes) >= criterion["min_nodes"]:
                    is_passed = True

            # Case 3: Advanced Logic (e.g., must have at least 2 IF statements)
            elif "min_type_count" in criterion:
                requirement_met = True
                for req_type, min_count in criterion["min_type_count"].items():
                    if type_counts[req_type] < min_count:
                        requirement_met = False
                        break
                is_passed = requirement_met

            earned = criterion["points"] if is_passed else 0
            total_earned += earned

            results.append({
                "id": criterion["id"],
                "name": criterion["name"],
                "status": "PASSED" if is_passed else "FAILED",
                "score": earned,
                "max": criterion["points"]
            })

        # --- STEP 3: TOPOLOGY VALIDATION (The "Judge" Logic) ---
        topology_results = []
        expected_topo = rubric.get("expected_topology", {})
        
        # Check for Essential Edges (e.g., START must lead to IO)
        # We check if a path exists between any node of Type A and any node of Type B
        essential_met = 0
        essential_edges = expected_topo.get("essential_edges", [])
        
        for source_type, target_type in essential_edges:
            # Find all nodes of source_type and target_type
            sources = [n["id"] for n in nodes if n["type"] == source_type]
            targets = [n["id"] for n in nodes if n["type"] == target_type]
            
            path_found = False
            for s in sources:
                for t in targets:
                    if G.has_node(s) and G.has_node(t):
                        if nx.has_path(G, s, t): # Mathematical path check
                            path_found = True
                            break
                if path_found: break
            
            if path_found:
                essential_met += 1

        # Calculate Topology Bonus/Penalty (Optional integration)
        topo_score = 0
        if essential_edges:
            topo_percentage = essential_met / len(essential_edges)
            # You can decide to add this to total_earned or keep it as metadata
        
        return {
            "score_summary": {
                "total": total_earned,
                "max": rubric["total_points"],
                "percentage": round((total_earned / rubric["total_points"]) * 100, 2),
                "topology_match": essential_met / len(essential_edges) if essential_edges else 1.0
            },
            "breakdown": results,
            "graph_metrics": {
                "node_count": len(nodes),
                "edge_count": len(edges),
                "is_cyclic": nx.is_directed_acyclic_graph(G) is False, # Detects loops
                "essential_paths_met": essential_met
            }
        }