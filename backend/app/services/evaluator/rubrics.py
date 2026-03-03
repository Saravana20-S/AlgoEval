
DEFAULT_RUBRIC = {
    "assignment_id": "algo_complex_01",
    "total_points": 25,
    "criteria": [
        # --- Structural Integrity (5 points) ---
        {
            "id": "struct_01",
            "name": "Standard Entry",
            "description": "Uses formal START/BEGIN syntax.",
            "points": 2,
            "required_type": "START"
        },
        {
            "id": "struct_02",
            "name": "Standard Exit",
            "description": "Uses formal END/STOP/FINISH syntax.",
            "points": 3,
            "required_type": "END"
        },

        # --- Data Handling (6 points) ---
        {
            "id": "data_01",
            "name": "I/O Interaction",
            "description": "Evidence of data ingestion or results display.",
            "points": 3,
            "required_type": "IO"
        },
        {
            "id": "data_02",
            "name": "Variable Manipulation",
            "description": "Presence of processing nodes (Calculations/Assignments).",
            "points": 3,
            "required_type": "PROCESS"
        },

        # --- Logic & Flow Control (9 points) ---
        {
            "id": "logic_01",
            "name": "Decision Branching",
            "description": "Uses conditional logic (IF/ELSE/CASE) to handle different states.",
            "points": 5,
            "required_type": "DECISION"
        },
        {
            "id": "logic_02",
            "name": "Procedural Depth",
            "description": "Algorithm demonstrates sufficient depth for the problem set.",
            "points": 4,
            "min_nodes": 8
        },

        # --- Best Practices (5 points) ---
        {
            "id": "bp_01",
            "name": "Efficiency Check",
            "description": "Bonus for including complex flow control (Loops/Decisions) > 2 times.",
            "points": 5,
            "min_type_count": {"DECISION": 2} 
        }
    ],
    # --- STEP 3: GRAPH TOPOLOGY RUBRIC ---
  
    "expected_topology": {
        "essential_edges": [
            ("START", "IO"),        
            ("IO", "DECISION"),    
            ("DECISION", "END")     
        ],
        "forbidden_patterns": [
            ("START", "END")       
        ]
    }
}

def get_rubric_by_id(assignment_id: str):
    """Scalable helper to fetch rubrics from a DB or dict"""

    return DEFAULT_RUBRIC