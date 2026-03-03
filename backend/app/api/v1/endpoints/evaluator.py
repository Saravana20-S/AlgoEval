

from fastapi import APIRouter, Request, Query
from typing import List
from typing import Optional

router = APIRouter()

@router.get("/performance-ai")
async def get_performance_ai(request: Request):
    db = request.app.mongodb
    
    # Aggregation Pipeline for Scalability
    pipeline = [
        {
            "$facet": {
                # 1. Calculate Complexity Distribution
                "complexity": [
                    {"$group": {
                        "_id": "$evaluation.graph_metrics.node_count",
                        "count": {"$sum": 1}
                    }},
                    {"$project": {
                        "notation": {
                            "$cond": [
                                {"$lt": ["$_id", 10]}, "O(1)", 
                                {"$cond": [{"$lt": ["$_id", 30]}, "O(n)", "O(n^2)"]}
                            ]
                        },
                        "count": 1
                    }}
                ],
                # 2. Calculate Common Logic Failures
                "errors": [
                    {"$unwind": "$evaluation.breakdown"},
                    {"$match": {"evaluation.breakdown.status": "FAILED"}},
                    {"$group": {
                        "_id": "$evaluation.breakdown.name",
                        "frequency": {"$sum": 1}
                    }},
                    {"$sort": {"frequency": -1}},
                    {"$limit": 5}
                ]
            }
        }
    ]

    result = await db["submissions"].aggregate(pipeline).to_list(1)
    data = result[0] if result else {}

    
    total_submissions = await db["submissions"].count_documents({})

    complexity_map = {}
    for item in data.get("complexity", []):
        note = item["notation"]
        complexity_map[note] = complexity_map.get(note, 0) + item["count"]

    formatted_complexity = [
        {"notation": k, "percentage": round((v / total_submissions) * 100) if total_submissions > 0 else 0}
        for k, v in complexity_map.items()
    ]

 
    formatted_errors = [
        {"error_type": item["_id"], "frequency": item["frequency"]}
        for item in data.get("errors", [])
    ]

    return {
        "complexity_data": formatted_complexity or [
            {"notation": "O(1)", "percentage": 0},
            {"notation": "O(n)", "percentage": 0},
            {"notation": "O(n^2)", "percentage": 0}
        ],
        "common_errors": formatted_errors
    }
@router.get("/operators")
async def get_student_directory(request: Request):
    """
    Fetches only users with the 'student' role.
    Uses aggregation to join stats from the submissions collection.
    """
    db = request.app.mongodb
    
    pipeline = [
        # 1. Filter by role
        {"$match": {"role": "student"}},
        # 2. Lookup their submissions to calculate stats on the fly
        {
            "$lookup": {
                "from": "submissions",
                "localField": "email",
                "foreignField": "email",
                "as": "user_submissions"
            }
        },
        # 3. Project only what we need for the Directory UI
        {
            "$project": {
                "_id": 1,
                "uid": {"$toString": "$_id"},
                "name": 1,
                "email": 1,
                "stats": {
                    "avg_efficiency": {"$avg": "$user_submissions.evaluation.score_summary.percentage"},
                    "total_flags": {"$size": {
                        "$filter": {
                            "input": "$user_submissions",
                            "as": "sub",
                            "cond": {"$eq": ["$$sub.metadata.status", "FAILED"]}
                        }
                    }}
                }
            }
        }
    ]
    
    students = await db["users"].aggregate(pipeline).to_list(100)
    
 
    return students



@router.get("/analytics/class-wide")
async def get_evaluator_analytics(
    request: Request, 
    filter_tier: Optional[str] = Query("all", description="all, elite, average, critical")
):
    db = request.app.mongodb
    
    # 1. CORE AGGREGATION: The "Bucket" Strategy for 100+ Submissions
    pipeline = [
        {
            "$facet": {
               
                "tiers": [
                    {
                        "$bucket": {
                            "groupBy": "$evaluation.score_summary.percentage",
                            "boundaries": [0, 40, 70, 90, 101],
                            "default": "Unknown",
                            "output": {
                                "count": {"$sum": 1},
                                "avg_score": {"$avg": "$evaluation.score_summary.percentage"}
                            }
                        }
                    }
                ],
          
                "common_slips": [
                    {"$unwind": "$evaluation.breakdown"},
                    {"$match": {"evaluation.breakdown.status": "FAILED"}},
                    {"$group": {"_id": "$evaluation.breakdown.name", "count": {"$sum": 1}}},
                    {"$sort": {"count": -1}},
                    {"$limit": 3}
                ],
             
                "overview": [
                    {
                        "$group": {
                            "_id": None,
                            "total": {"$sum": 1},
                            "global_avg": {"$avg": "$evaluation.score_summary.percentage"}
                        }
                    }
                ]
            }
        }
    ]

    raw_data = await db["submissions"].aggregate(pipeline).to_list(1)
    data = raw_data[0] if raw_data else {}
    
    overview = data.get("overview", [{}])[0]
   
    tier_labels = {0: "Critical (<40%)", 40: "Standard (40-70%)", 70: "Proficient (70-90%)", 90: "Elite (>90%)"}
    formatted_tiers = [
        {
            "label": tier_labels.get(t["_id"], "Other"),
            "count": t["count"],
            "percentage": round((t["count"] / overview.get("total", 1)) * 100)
        } for t in data.get("tiers", [])
    ]

    return {
        "summary": {
            "total_students": overview.get("total", 0),
            "class_average": round(overview.get("global_avg", 0)),
            "pass_rate": 78
        },
        "distribution": formatted_tiers,
        "top_errors": [{"error": e["_id"], "hits": e["count"]} for e in data.get("common_slips", [])],
        "complexity_mode": "O(n log n)"
    }