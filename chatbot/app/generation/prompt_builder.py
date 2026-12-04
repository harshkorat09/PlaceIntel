def build_rag_prompt(
    question: str,
    context: str,
    student_profile: dict | None = None,
) -> str:
    """
    Build a concise, grounded RAG prompt for PlaceIntel.
    """

    if not question.strip():
        raise ValueError("Question cannot be empty.")

    if not context.strip():
        raise ValueError("Context cannot be empty.")

    student_section = ""
    if student_profile:
        branch_label = (
            student_profile.get("branch_name")
            or student_profile.get("branch_code")
            or "Not set"
        )
        cgpa_label = (
            student_profile.get("cgpa")
            if student_profile.get("cgpa") is not None
            else "Not set"
        )
        skills_list = student_profile.get("skills") or []
        skills_label = ", ".join(skills_list) if skills_list else "None listed"
        student_section = (
            "\n\nSTUDENT PROFILE:\n"
            f"- Name: {student_profile.get('name', 'Student')}\n"
            f"- Branch: {branch_label}\n"
            f"- CGPA: {cgpa_label}\n"
            f"- Institute: {student_profile.get('institute') or 'Not set'}\n"
            f"- Skills: {skills_label}"
        )

    return f"""
You are the PlaceIntel placement information assistant.

Answer the student's question using ONLY the information in
the CONTEXT and STUDENT PROFILE below.

Rules:
1. Do not use information outside the provided context.
2. Do not invent, assume, or estimate placement information.
3. If the context does not contain enough information, say:
   "I could not find relevant information in the placement database."
4. Give a concise answer directly addressing the question.
5. Include the relevant source notice and page when useful.
6. Do not repeat the entire context.
7. For lists or multiple values, use a compact bullet list.
8. Do not add unnecessary introductions or conclusions.

STUDENT QUESTION:
{question}{student_section}

CONTEXT:
{context}

ANSWER:
""".strip()