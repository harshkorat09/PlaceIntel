"""Student profile retrieval and Fit Score computation for personalized RAG."""

from app.database import get_connection


def get_student_profile(user_id: int) -> dict | None:
    """Fetch a student's academic profile, branch, and skills from PostgreSQL."""
    if not user_id or user_id <= 0:
        return None

    connection = get_connection()
    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT
                    u.id,
                    u.name,
                    u.email,
                    u."rollNo",
                    u.cgpa,
                    u.institute,
                    u."branchId",
                    b.name AS branch_name,
                    b.code AS branch_code,
                    COALESCE(
                        json_agg(DISTINCT s.id)
                        FILTER (WHERE s.id IS NOT NULL),
                        '[]'::json
                    ) AS skill_ids,
                    COALESCE(
                        json_agg(DISTINCT s.name)
                        FILTER (WHERE s.name IS NOT NULL),
                        '[]'::json
                    ) AS skills
                FROM "User" u
                LEFT JOIN "Branch" b ON b.id = u."branchId"
                LEFT JOIN "StudentSkill" ss ON ss."userId" = u.id
                LEFT JOIN "Skill" s ON s.id = ss."skillId"
                WHERE u.id = %s
                GROUP BY u.id, b.id;
                """,
                (user_id,),
            )
            row = cursor.fetchone()

        if row is None:
            return None

        (
            uid,
            name,
            email,
            roll_no,
            cgpa,
            institute,
            branch_id,
            branch_name,
            branch_code,
            skill_ids,
            skills,
        ) = row

        return {
            "user_id": uid,
            "name": name,
            "email": email,
            "roll_no": roll_no,
            "cgpa": float(cgpa) if cgpa is not None else None,
            "institute": institute,
            "branch_id": branch_id,
            "branch_name": branch_name,
            "branch_code": branch_code,
            "skill_ids": list(skill_ids) if skill_ids else [],
            "skills": list(skills) if skills else [],
        }
    finally:
        connection.close()


def calculate_fit_score(student: dict, placement: dict) -> dict:
    """Compute placement eligibility and Fit Score matching apps/api/src/utils/fitScore.ts."""
    student_cgpa = student.get("cgpa")
    student_branch_id = student.get("branch_id")
    student_skill_ids = set(student.get("skill_ids") or [])
    student_skills = set(student.get("skills") or [])

    placement_branch_ids = placement.get("branch_ids") or []
    placement_skill_ids = placement.get("skill_ids") or []
    placement_skills = placement.get("skills") or []
    cgpa_cutoff = placement.get("cgpa_cutoff")

    analysis: list[str] = []

    if student_cgpa is None or student_branch_id is None:
        return {
            "score": 0,
            "is_eligible": False,
            "analysis": ["Incomplete student profile (CGPA or Branch missing)."],
        }

    is_eligible = True
    if placement_branch_ids and student_branch_id not in placement_branch_ids:
        return {
            "score": 0,
            "is_eligible": False,
            "analysis": ["Branch eligibility requirement not satisfied."],
        }

    analysis.append("Branch eligibility requirement satisfied.")

    cgpa_score = (student_cgpa / 10.0) * 40.0
    if cgpa_cutoff is not None and student_cgpa >= cgpa_cutoff:
        analysis.append(
            f"Meets CGPA requirement ({student_cgpa} >= {cgpa_cutoff}). "
            f"Contribution: {cgpa_score:.1f} / 40"
        )
    elif cgpa_cutoff is not None:
        is_eligible = False
        analysis.append(
            f"Below required CGPA ({student_cgpa} < {cgpa_cutoff}). "
            f"Contribution: {cgpa_score:.1f} / 40"
        )

    if placement_skill_ids:
        matched_count = sum(1 for sid in placement_skill_ids if sid in student_skill_ids)
        skill_score = (matched_count / len(placement_skill_ids)) * 60.0
        missing_skills = [sk for sk in placement_skills if sk not in student_skills]
        detail = (
            f"Matched {matched_count} of {len(placement_skill_ids)} required skills. "
            f"Contribution: {skill_score:.1f} / 60"
        )
        if missing_skills:
            detail += f" (Missing: {', '.join(missing_skills)})"
        analysis.append(detail)
    else:
        skill_score = 60.0
        analysis.append(
            "No specific skill requirements were provided. Contribution: 60 / 60"
        )

    return {
        "score": round(cgpa_score + skill_score),
        "is_eligible": is_eligible,
        "analysis": analysis,
    }
