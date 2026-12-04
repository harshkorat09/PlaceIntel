"""
Structured placement retrieval from PostgreSQL.

Queries Placement records joined with Company, Branch, and Skill
using keyword matching, intent-aware sorting, and company metadata.
"""

import re

from app.database import get_connection


MAX_STRUCTURED_RESULTS = 10
SHORT_BRANCH_TOKENS = {"ce", "it", "me", "ee", "cs", "ec", "ai", "ml"}
PACKAGE_SORT_KEYWORDS = {"highest", "top", "best", "maximum", "max", "richest"}
OPEN_STATUS_KEYWORDS = {"open", "upcoming", "ongoing", "active", "current", "currently", "available", "eligible"}


def _tokenize(text: str) -> list[str]:
    """Return lowercased word tokens from text."""
    return re.findall(r"[a-zA-Z0-9]+", text.lower())


def _detect_query_mode(tokens: list[str]) -> tuple[str, str | None]:
    """Determine SQL ordering and optional status filter from query tokens."""
    token_set = set(tokens)
    order_by = 'p.id DESC'
    status_filter = None

    if token_set & PACKAGE_SORT_KEYWORDS:
        order_by = 'COALESCE(p."maxPackage", p."minPackage", 0) DESC, p.id DESC'
    elif "deadline" in token_set or "soon" in token_set or "nearest" in token_set:
        order_by = "p.deadline ASC, p.id DESC"

    if token_set & OPEN_STATUS_KEYWORDS:
        status_filter = "LOWER(p.status) IN ('upcoming', 'ongoing', 'open', 'active')"

    return order_by, status_filter


def retrieve_structured_placements(
    question: str,
    company_filter: str | None = None,
    limit: int = MAX_STRUCTURED_RESULTS,
) -> list[dict]:
    """Retrieve structured placement records relevant to the user question."""
    if company_filter:
        return _fetch_placements(
            where_clause="LOWER(c.name) = LOWER(%s)",
            params=[company_filter],
            limit=limit,
        )

    if not question.strip():
        return []

    tokens = _tokenize(question)
    if not tokens:
        return []

    order_by, status_filter = _detect_query_mode(tokens)

    # For ranking/open-drive/personal queries without a specific company,
    # return the sorted active/all placements directly so comparisons & eligibility work.
    token_set = set(tokens)
    if (token_set & PACKAGE_SORT_KEYWORDS) or (
        ("my" in token_set or "eligible" in token_set or "fit" in token_set)
        and (token_set & OPEN_STATUS_KEYWORDS or "branch" in token_set or "score" in token_set)
    ):
        where_clause = status_filter or "TRUE"
        results = _fetch_placements(
            where_clause=where_clause,
            params=[],
            limit=limit,
            order_by=order_by,
        )
        if results:
            return results

    conditions = []
    params: list[str] = []

    for token in tokens:
        if len(token) < 3 and token not in SHORT_BRANCH_TOKENS:
            continue
        pattern = f"%{token}%"
        conditions.append(
            """(
                LOWER(c.name) LIKE %s
                OR LOWER(p.position) LIKE %s
                OR LOWER(p.status) LIKE %s
                OR EXISTS (
                    SELECT 1 FROM "PlacementBranch" pb2
                    JOIN "Branch" b2 ON b2.id = pb2."branchId"
                    WHERE pb2."placementId" = p.id
                      AND (LOWER(b2.name) LIKE %s OR LOWER(b2.code) LIKE %s)
                )
                OR EXISTS (
                    SELECT 1 FROM "PlacementSkill" ps2
                    JOIN "Skill" s2 ON s2.id = ps2."skillId"
                    WHERE ps2."placementId" = p.id
                      AND LOWER(s2.name) LIKE %s
                )
            )"""
        )
        params.extend([pattern, pattern, pattern, pattern, pattern, pattern])

    if not conditions:
        return _fetch_placements(
            where_clause=status_filter or "TRUE",
            params=[],
            limit=limit,
            order_by=order_by,
        )

    where_clause = f"({' OR '.join(conditions)})"
    if status_filter:
        where_clause = f"{status_filter} AND {where_clause}"

    results = _fetch_placements(
        where_clause=where_clause,
        params=params,
        limit=limit,
        order_by=order_by,
    )

    if not results:
        return _fetch_placements(
            where_clause=status_filter or "TRUE",
            params=[],
            limit=limit,
            order_by=order_by,
        )

    return results


def _fetch_placements(
    where_clause: str,
    params: list,
    limit: int,
    order_by: str = "p.id DESC",
) -> list[dict]:
    """Execute the structured placement JOIN query and return results."""
    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                f"""
                SELECT
                    p.id,
                    c.name                    AS company_name,
                    c.sector                  AS company_sector,
                    c.location                AS company_location,
                    c.size                    AS company_size,
                    c."foundedYear"           AS company_founded_year,
                    c.website                 AS company_website,
                    c.description             AS company_description,
                    p.position,
                    p."minPackage",
                    p."maxPackage",
                    p."cgpaCutoff",
                    p.deadline,
                    p.status,
                    p.description,
                    COALESCE(
                        json_agg(DISTINCT b.id)
                        FILTER (WHERE b.id IS NOT NULL),
                        '[]'::json
                    )                         AS branch_ids,
                    COALESCE(
                        json_agg(DISTINCT b.name)
                        FILTER (WHERE b.name IS NOT NULL),
                        '[]'::json
                    )                         AS branches,
                    COALESCE(
                        json_agg(DISTINCT s.id)
                        FILTER (WHERE s.id IS NOT NULL),
                        '[]'::json
                    )                         AS skill_ids,
                    COALESCE(
                        json_agg(DISTINCT s.name)
                        FILTER (WHERE s.name IS NOT NULL),
                        '[]'::json
                    )                         AS skills
                FROM "Placement" p
                JOIN "Company" c
                    ON c.id = p."companyId"
                LEFT JOIN "PlacementBranch" pb
                    ON pb."placementId" = p.id
                LEFT JOIN "Branch" b
                    ON b.id = pb."branchId"
                LEFT JOIN "PlacementSkill" ps
                    ON ps."placementId" = p.id
                LEFT JOIN "Skill" s
                    ON s.id = ps."skillId"
                WHERE {where_clause}
                GROUP BY p.id, c.id
                ORDER BY {order_by}
                LIMIT %s;
                """,
                params + [limit],
            )

            rows = cursor.fetchall()

        results = []

        for row in rows:
            (
                placement_id,
                company_name,
                company_sector,
                company_location,
                company_size,
                company_founded_year,
                company_website,
                company_description,
                position,
                min_package,
                max_package,
                cgpa_cutoff,
                deadline,
                status,
                description,
                branch_ids_json,
                branches_json,
                skill_ids_json,
                skills_json,
            ) = row

            if min_package is not None and max_package is not None:
                ctc = (
                    f"{min_package:g}–{max_package:g}"
                    if min_package != max_package
                    else f"{min_package:g}"
                )
            elif min_package is not None or max_package is not None:
                val = min_package if min_package is not None else max_package
                ctc = f"{val:g}"
            else:
                ctc = None

            deadline_str = (
                deadline.strftime("%Y-%m-%d")
                if deadline is not None
                else "Not specified"
            )

            results.append(
                {
                    "placement_id": placement_id,
                    "company_name": company_name,
                    "company_sector": company_sector,
                    "company_location": company_location,
                    "company_size": company_size,
                    "company_founded_year": company_founded_year,
                    "company_website": company_website,
                    "company_description": company_description,
                    "position": position,
                    "ctc": ctc,
                    "cgpa_cutoff": float(cgpa_cutoff) if cgpa_cutoff is not None else None,
                    "deadline": deadline_str,
                    "status": status,
                    "description": description,
                    "branch_ids": list(branch_ids_json) if branch_ids_json else [],
                    "branches": list(branches_json) if branches_json else [],
                    "skill_ids": list(skill_ids_json) if skill_ids_json else [],
                    "skills": list(skills_json) if skills_json else [],
                    "source_type": "structured",
                }
            )

        return results

    finally:
        connection.close()
