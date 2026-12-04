from pathlib import Path
import os
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.section import WD_SECTION, WD_ORIENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from PIL import Image, ImageDraw, ImageFont

OUT=Path(r"D:\PlaceIntel\documentation\final-report")
OUT.mkdir(parents=True,exist_ok=True)
FIGURES=OUT/"figures"
FIGURES.mkdir(parents=True,exist_ok=True)
DOCX=Path(os.environ.get("PLACEINTEL_DOCX_OUT",OUT/"PlaceIntel_Final_Project_Report.docx"))
TEAM=[("Om Ghori","24DCE043"),("Harsh Korat","24DCE060"),("Het Mangukiya","24DCE067")]
TITLE="PlaceIntel — Online Placement Intelligence Platform"
GUIDE="Mrs. Pooja Singh Chaudhary"
DEPT="Department of Computer Science & Engineering"

def font(f,size=12,bold=None,italic=None,name="Times New Roman"):
    f.name=name; f.size=Pt(size); f.color.rgb=RGBColor(0,0,0)
    if bold is not None: f.bold=bold
    if italic is not None: f.italic=italic

def rf(style):
    rp=style.element.get_or_add_rPr()
    x=rp.rFonts
    if x is None: x=OxmlElement("w:rFonts"); rp.insert(0,x)
    for a in ("ascii","hAnsi","eastAsia","cs"): x.set(qn("w:"+a),"Times New Roman")

def page_border(s, enabled=True, line="double", size=4, space=18):
    sp=s._sectPr; b=sp.find(qn("w:pgBorders"))
    if b is None: b=OxmlElement("w:pgBorders"); sp.append(b)
    b.set(qn("w:offsetFrom"),"page")
    for a in ("top","left","bottom","right"):
        e=b.find(qn("w:"+a))
        if e is None: e=OxmlElement("w:"+a); b.append(e)
        for k,v in (("val",line if enabled else "nil"),("sz",str(size)),("space",str(space)),("color","000000")): e.set(qn("w:"+k),v)

def cell_border(c,size=5):
    tcpr=c._tc.get_or_add_tcPr(); bd=tcpr.first_child_found_in("w:tcBorders")
    if bd is None: bd=OxmlElement("w:tcBorders"); tcpr.append(bd)
    for a in ("top","left","bottom","right"):
        e=OxmlElement("w:"+a); e.set(qn("w:val"),"single" if size else "nil"); e.set(qn("w:sz"),str(size)); e.set(qn("w:color"),"000000"); bd.append(e)
    mar=OxmlElement("w:tcMar")
    for a,v in (("top","70"),("start","70"),("bottom","70"),("end","70")):
        e=OxmlElement("w:"+a); e.set(qn("w:w"),v); e.set(qn("w:type"),"dxa"); mar.append(e)
    tcpr.append(mar)

def field(run,instruction):
    for tag,val in (("fldChar","begin"),("instrText",instruction),("fldChar","separate"),("t",""),("fldChar","end")):
        e=OxmlElement("w:"+tag)
        if tag=="fldChar": e.set(qn("w:fldCharType"),val)
        elif tag=="instrText": e.set(qn("xml:space"),"preserve"); e.text=val
        elif tag=="t": e.text=val
        run._r.append(e)

def chrome(s,cert=False,cover=False):
    landscape = s.orientation == WD_ORIENT.LANDSCAPE
    s.header.is_linked_to_previous=False; s.footer.is_linked_to_previous=False
    if landscape:
        s.page_width=Inches(11.69); s.page_height=Inches(8.27)
        s.left_margin=Inches(1.25); s.right_margin=Inches(1)
        s.top_margin=Inches(1); s.bottom_margin=Inches(1)
    else:
        s.page_width=Inches(8.27); s.page_height=Inches(11.69)
        s.left_margin=Inches(.8 if cover else 1.2 if cert else 1.25); s.right_margin=Inches(.8 if (cover or cert) else 1)
        s.top_margin=Inches(.69 if cover else .8 if cert else 1); s.bottom_margin=Inches(.8 if (cover or cert) else 1)
    s.header_distance=Inches(.85 if cover else .5); s.footer_distance=Inches(.85 if cover else .5)
    # Word carries section page-border properties forward unless later sections
    # explicitly cancel them. Keep the supplied ornamental border on certificates only.
    page_border(s, cert or cover, "single" if cover else "double", 4, 50 if cover else 18)
    p=s.header.paragraphs[0]; p.alignment=WD_ALIGN_PARAGRAPH.LEFT; p.paragraph_format.space_after=Pt(0)
    r=p.add_run("CANDIDATE ROLL NOS.: 24DCE043, 24DCE060, 24DCE067"); font(r.font,8,True)
    ft=s.footer
    for p0 in list(ft._element.findall(".//"+qn("w:p"))):
        par=p0.getparent()
        if par is not None: par.remove(p0)
    footer_width=9.44 if landscape else 6.02
    footer_cols=(2.2,1.0,6.24) if landscape else (1.5,1.0,3.52)
    t=ft.add_table(rows=1,cols=3,width=Inches(footer_width)); t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.autofit=False
    for c,w in zip(t.rows[0].cells,footer_cols): c.width=Inches(w); c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER; cell_border(c,0)
    vals=("DEPSTAR","Page ",DEPT); aligns=(WD_ALIGN_PARAGRAPH.LEFT,WD_ALIGN_PARAGRAPH.CENTER,WD_ALIGN_PARAGRAPH.RIGHT)
    for i,c in enumerate(t.rows[0].cells):
        p=c.paragraphs[0]; p.alignment=aligns[i]; p.paragraph_format.space_after=Pt(0); p.paragraph_format.line_spacing=1
        r=p.add_run(vals[i]); font(r.font,8,i==0)
        if i==1: field(p.add_run()," PAGE ")

def set_update(d):
    e=d.settings.element.find(qn("w:updateFields"))
    if e is None: e=OxmlElement("w:updateFields"); d.settings.element.append(e)
    e.set(qn("w:val"),"true")

def para(d,text,size=12,align=WD_ALIGN_PARAGRAPH.JUSTIFY,after=24,before=0,line=1.5,italic=False,bold=False,left=0):
    p=d.add_paragraph(style="Normal"); p.alignment=align
    f=p.paragraph_format; f.space_before=Pt(before); f.space_after=Pt(after); f.line_spacing=line
    if left: f.left_indent=Inches(left)
    r=p.add_run(text); font(r.font,size,bold,italic)
    return p

def h(d,text,lvl=1):
    p=d.add_paragraph(style=f"Heading {lvl}"); p.paragraph_format.keep_with_next=True; p.paragraph_format.keep_together=True
    p.paragraph_format.space_before=Pt(24)
    p.paragraph_format.space_after=Pt(24); p.paragraph_format.line_spacing=1
    p.alignment=WD_ALIGN_PARAGRAPH.LEFT; r=p.add_run(text); font(r.font,{1:16,2:14,3:12}[lvl],True); return p

def front_heading(d,text,size=16):
    p=d.add_paragraph(style="Normal"); p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before=Pt(24); p.paragraph_format.space_after=Pt(24)
    p.paragraph_format.keep_with_next=True; p.paragraph_format.keep_together=True
    r=p.add_run(text); font(r.font,size,True)
    return p

def table(d,heads,rows,widths,size=12,repeat=True):
    # Institutional body text size applies to report data tables; table contents remain single-spaced.
    size=12
    t=d.add_table(rows=1,cols=len(heads)); t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.style="Table Grid"; t.autofit=False
    for i,x in enumerate(heads):
        c=t.rows[0].cells[i]; c.text=""; p=c.paragraphs[0]; p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_after=Pt(0); p.paragraph_format.line_spacing=1
        r=p.add_run(str(x)); font(r.font,size,True); c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER; cell_border(c)
    if repeat:
        pr=t.rows[0]._tr.get_or_add_trPr(); e=OxmlElement("w:tblHeader"); e.set(qn("w:val"),"true"); pr.append(e)
    for row in rows:
        cells=t.add_row().cells
        trpr=t.rows[-1]._tr.get_or_add_trPr(); cant=OxmlElement("w:cantSplit"); trpr.append(cant)
        for i,x in enumerate(row):
            c=cells[i]; c.text=""; p=c.paragraphs[0]; p.alignment=WD_ALIGN_PARAGRAPH.LEFT; p.paragraph_format.space_after=Pt(0); p.paragraph_format.line_spacing=1
            r=p.add_run(str(x)); font(r.font,size); c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER; cell_border(c)
    if widths:
        for row in t.rows:
            for c,w in zip(row.cells,widths): c.width=Inches(w)
    d.add_paragraph().paragraph_format.space_after=Pt(3)
    return t

def cap(d,text,above=False):
    p=d.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before=Pt(24); p.paragraph_format.space_after=Pt(24); p.paragraph_format.line_spacing=1; p.paragraph_format.keep_with_next=above; p.paragraph_format.keep_together=True
    r=p.add_run(text); font(r.font,12)
    return p

def diagram_font(size,bold=False):
    name="timesbd.ttf" if bold else "times.ttf"
    try: return ImageFont.truetype(str(Path(r"C:\Windows\Fonts")/name),size)
    except OSError: return ImageFont.load_default()

def diagram_arrow(draw,start,end,label=None,font=None,dash=False):
    import math
    x1,y1=start; x2,y2=end
    if dash:
        steps=max(1,int(math.hypot(x2-x1,y2-y1)//24))
        for i in range(0,steps,2):
            a=i/steps; b=min((i+1)/steps,1)
            draw.line((x1+(x2-x1)*a,y1+(y2-y1)*a,x1+(x2-x1)*b,y1+(y2-y1)*b),fill="black",width=4)
    else: draw.line((start,end),fill="black",width=5)
    angle=math.atan2(y2-y1,x2-x1); length=26; wing=14
    pts=[end,(x2-length*math.cos(angle)+wing*math.sin(angle),y2-length*math.sin(angle)-wing*math.cos(angle)),(x2-length*math.cos(angle)-wing*math.sin(angle),y2-length*math.sin(angle)+wing*math.cos(angle))]
    draw.polygon(pts,fill="black")
    if label:
        f=font or diagram_font(36)
        mx=(x1+x2)//2; my=(y1+y2)//2
        box=draw.textbbox((0,0),label,font=f); tw=box[2]-box[0]; th=box[3]-box[1]
        draw.rectangle((mx-tw//2-9,my-th//2-8,mx+tw//2+9,my+th//2+8),fill="white")
        draw.text((mx,my),label,font=f,fill="black",anchor="mm")

def diagram_polyline(draw,points,width=5):
    import math
    draw.line(points,fill="black",width=width,joint="curve")
    x1,y1=points[-2]; x2,y2=points[-1]
    angle=math.atan2(y2-y1,x2-x1); length=26; wing=14
    pts=[(x2,y2),(x2-length*math.cos(angle)+wing*math.sin(angle),y2-length*math.sin(angle)-wing*math.cos(angle)),(x2-length*math.cos(angle)-wing*math.sin(angle),y2-length*math.sin(angle)+wing*math.cos(angle))]
    draw.polygon(pts,fill="black")

def diagram_multiline_center(draw,center,text,font,spacing=6):
    box=draw.multiline_textbbox((0,0),text,font=font,align="center",spacing=spacing)
    x=center[0]-(box[2]-box[0])/2; y=center[1]-(box[3]-box[1])/2
    draw.multiline_text((x,y),text,font=font,fill="black",align="center",spacing=spacing)

def diagram_box(draw,box,title,lines,body_font,title_font,outline_width=5):
    x1,y1,x2,y2=box
    draw.rectangle(box,outline="black",width=outline_width,fill="white")
    draw.line((x1,y1+68,x2,y1+68),fill="black",width=3)
    draw.text(((x1+x2)//2,y1+34),title,font=title_font,fill="black",anchor="mm")
    diagram_multiline_center(draw,((x1+x2)//2,y1+175),"\n".join(lines),body_font,spacing=9)

def architecture_figure():
    path=FIGURES/"Fig_5_1_PlaceIntel_Architecture_BW.png"
    im=Image.new("RGB",(1800,900),"white"); dr=ImageDraw.Draw(im)
    title=diagram_font(50,True); head=diagram_font(38,True); body=diagram_font(34)
    dr.text((900,40),"PlaceIntel Architecture and Chatbot Boundary",font=title,fill="black",anchor="mt")
    diagram_box(dr,(45,210,410,490),"Web client",["React 19 · TypeScript","REST via Axios","Started separately"],body,head)
    diagram_box(dr,(510,210,920,490),"Application API",["Express 5 · Prisma","Auth · filters · Fit Score","Forwards /api/chat"],body,head)
    diagram_box(dr,(1020,210,1370,490),"Database",["PostgreSQL 15","Relational records","pgvector enabled"],body,head)
    diagram_box(dr,(1470,210,1755,490),"Compose target",["apps/chatbot","Placeholder /chat"],body,head)
    diagram_arrow(dr,(410,350),(510,350))
    diagram_arrow(dr,(920,350),(1020,350))
    diagram_polyline(dr,[(920,445),(950,540),(1600,540),(1600,490)])
    dr.rectangle((170,650,1630,860),outline="black",width=5,fill="white")
    dr.text((900,685),"Separate source tree: chatbot/app",font=head,fill="black",anchor="mt")
    diagram_multiline_center(dr,(900,765),"FastAPI · PDF ingestion · chunking · embeddings · retrieval · generation\nNot launched by Compose; end-to-end connection is unverified",body,spacing=8)
    im.save(path); return path

def sequence_figure():
    path=FIGURES/"Fig_5_2_Fit_Score_Sequence_BW.png"
    im=Image.new("RGB",(1500,960),"white"); dr=ImageDraw.Draw(im)
    title=diagram_font(48,True); head=diagram_font(34,True); body=diagram_font(30)
    dr.text((750,35),"Fit Score Request Sequence — Source-Level Design",font=title,fill="black",anchor="mt")
    xs=[190,560,930,1300]; names=["Student\nclient","Express API","PostgreSQL","Fit Score\nutility"]
    for x,n in zip(xs,names):
        dr.rectangle((x-145,145,x+145,255),outline="black",width=4,fill="white")
        diagram_multiline_center(dr,(x,200),n,head,spacing=2)
        for y in range(270,840,38): dr.line((x,y,x,y+19),fill="black",width=3)
    actions=[
        (190,560,340,"GET /:id/fit-score"),
        (560,930,445,"Load profile + placement"),
        (930,560,550,"Profile and requirement IDs"),
        (560,1300,655,"calculateFitScore(input)"),
        (1300,560,760,"Score, analysis, eligibility"),
        (560,190,850,"JSON result"),
    ]
    for a,b,y,label in actions: diagram_arrow(dr,(a,y),(b,y),label,body)
    dr.text((750,910),"JWT verification precedes the controller. This design flow is not an end-to-end test result.",font=body,fill="black",anchor="mt")
    im.save(path); return path

def erd_figure():
    path=FIGURES/"Fig_5_3_Current_Prisma_ERD_BW.png"
    im=Image.new("RGB",(3000,1900),"white"); dr=ImageDraw.Draw(im)
    title=diagram_font(68,True); head=diagram_font(52,True); body=diagram_font(42); rel=diagram_font(34,True)
    dr.text((1500,25),"Current Prisma Entity–Relationship Model",font=title,fill="black",anchor="mt")
    boxes={
      "Company":(80,180,560,480,["PK id · UNIQUE name","sector · location · size"]),
      "Placement":(800,180,1400,480,["PK id · FK companyId","position · min/maxPackage","deadline · driveDate?","cgpaCutoff · status"]),
      "Attachment":(1630,180,2180,480,["PK id · FK placementId","filePath · fileType","UNIQUE fileHash"]),
      "PlacementChunk":(2350,180,2900,480,["PK id · FK attachmentId","chunkText · embedding?","pageNumber · chunkIndex"]),
      "Branch":(80,700,560,980,["PK id · UNIQUE name","code · degree"]),
      "PlacementBranch":(800,700,1400,980,["PK/FK placementId","PK/FK branchId"]),
      "PlacementSkill":(1630,700,2180,980,["PK/FK placementId","PK/FK skillId"]),
      "Skill":(2350,700,2900,980,["PK id · UNIQUE name"]),
      "User":(80,1140,560,1420,["PK id · UNIQUE email","role · name · rollNo?","cgpa? · branchId? FK"]),
      "StudentSkill":(800,1140,1400,1420,["PK/FK userId","PK/FK skillId"]),
      "ChatSession":(80,1580,560,1830,["PK id · FK userId"]),
      "ChatMessage":(800,1580,1400,1830,["PK id · FK sessionId","role · content · createdAt"]),
    }
    # Parent-to-child arrows follow declared foreign keys; the layout keeps relationship lines between rows.
    diagram_arrow(dr,(560,330),(800,330),"1:N",rel)                          # Company -> Placement
    diagram_arrow(dr,(1400,330),(1630,330),"1:N",rel)                        # Placement -> Attachment
    diagram_arrow(dr,(2180,330),(2350,330),"1:N",rel)                        # Attachment -> PlacementChunk
    diagram_arrow(dr,(560,840),(800,840),"1:N",rel)                          # Branch -> PlacementBranch
    diagram_arrow(dr,(1100,480),(1100,700),"1:N",rel)                        # Placement -> PlacementBranch
    diagram_arrow(dr,(1400,430),(1630,760),"1:N",rel)                        # Placement -> PlacementSkill
    diagram_arrow(dr,(2350,840),(2180,840),"1:N",rel)                        # Skill -> PlacementSkill
    diagram_arrow(dr,(560,1280),(800,1280),"1:N",rel)                        # User -> StudentSkill
    # Branch -> User (nullable User.branchId) follows the clear left column.
    diagram_arrow(dr,(320,980),(320,1140),"1:N",rel)
    diagram_arrow(dr,(320,1420),(320,1580),"1:N",rel)                       # User -> ChatSession
    diagram_arrow(dr,(560,1705),(800,1705),"1:N",rel)                       # ChatSession -> ChatMessage
    # Skill -> StudentSkill routes around the right side and the lower model rows.
    diagram_polyline(dr,[(2900,840),(2960,840),(2960,1510),(1100,1510),(1100,1420)])
    dr.text((2100,1490),"Skill 1:N StudentSkill",font=rel,fill="black",anchor="mm")
    for name,(x1,y1,x2,y2,fields) in boxes.items(): diagram_box(dr,(x1,y1,x2,y2),name,fields,body,head,4)
    dr.text((1500,1850),"Arrows mark one-to-many foreign-key paths; StudentSkill, PlacementBranch and PlacementSkill use composite keys. ? = nullable.",font=body,fill="black",anchor="mt")
    im.save(path); return path

def rag_figure():
    path=FIGURES/"Fig_5_4_RAG_Integration_Boundary_BW.png"
    im=Image.new("RGB",(2100,1250),"white"); dr=ImageDraw.Draw(im)
    title=diagram_font(58,True); head=diagram_font(40,True); body=diagram_font(34); small=diagram_font(36)
    dr.text((1050,40),"Separate RAG Code Path and Active Integration Boundary",font=title,fill="black",anchor="mt")
    dr.rectangle((55,135,2045,1035),outline="black",width=5,fill="white")
    dr.text((1050,155),"chatbot/app — present in source; not the Docker Compose target",font=head,fill="black",anchor="mt")
    ingest=[(100,270,450,455,"PDF upload","Admin API /\ningestion route"),(560,270,930,455,"Check duplicate","SHA-256\nfile hash"),(1040,270,1390,455,"Extract and\nchunk","PyMuPDF;\npage metadata"),(1500,270,1980,455,"Embed and\nstore","Gemini API;\nPostgreSQL/pgvector")]
    for x1,y1,x2,y2,t,s in ingest:
        dr.rectangle((x1,y1,x2,y2),outline="black",width=4,fill="white"); diagram_multiline_center(dr,((x1+x2)//2,y1+50),t,head,spacing=2); diagram_multiline_center(dr,((x1+x2)//2,y1+135),s,body)
    for x in [(450,360,560,360),(930,360,1040,360),(1390,360,1500,360)]: diagram_arrow(dr,(x[0],x[1]),(x[2],x[3]),font=small)
    query=[(100,650,400,845,"Question"),(485,650,800,845,"Hybrid\nretrieval","structured SQL\n+ vector search"),(885,650,1190,845,"Select\ncontext","similarity threshold;\nup to five chunks"),(1275,650,1575,845,"Generate\nanswer","context-constrained\nprompt"),(1660,650,1990,845,"Build sources","notice and page\nmetadata")]
    for item in query:
        x1,y1,x2,y2,t,*rest=item
        dr.rectangle((x1,y1,x2,y2),outline="black",width=4,fill="white")
        diagram_multiline_center(dr,((x1+x2)//2,y1+50),t,head,spacing=2)
        if rest: diagram_multiline_center(dr,((x1+x2)//2,y1+130),rest[0],body)
    for a,b in [((400,745),(485,745)),((800,745),(885,745)),((1190,745),(1275,745)),((1575,745),(1660,745))]: diagram_arrow(dr,a,b,font=small)
    dr.text((1050,950),"Intended code response: answer + sources. Retrieval/generation behavior has not been verified end to end.",font=body,fill="black",anchor="mt")
    # The actual active Compose service is shown outside the separate implementation boundary.
    dr.rectangle((300,1080,1800,1215),outline="black",width=4,fill="white")
    diagram_multiline_center(dr,(1050,1145),"Compose target: apps/chatbot · placeholder /chat\nanswer + sources shape; no retrieval, persistence or ingestion",diagram_font(34,True),spacing=4)
    im.save(path); return path
def bullet(d,text):
    p=d.add_paragraph(style="List Bullet"); p.paragraph_format.space_after=Pt(0); p.paragraph_format.line_spacing=1; p.alignment=WD_ALIGN_PARAGRAPH.JUSTIFY
    r=p.add_run(text); font(r.font,12)
def chapter(d,n,title):
    d.add_page_break(); h(d,f"CHAPTER {n}: {title.upper()}",1)

def landscape_page(d):
    s=d.add_section(WD_SECTION.NEW_PAGE); s.orientation=WD_ORIENT.LANDSCAPE; chrome(s); return s

def portrait_page(d):
    s=d.add_section(WD_SECTION.NEW_PAGE); s.orientation=WD_ORIENT.PORTRAIT; chrome(s); return s
def toc(d):
    p=d.add_paragraph(); r=p.add_run()
    field(r,' TOC \\o "1-3" \\h \\z \\u ')

d=Document()
chrome(d.sections[0],cover=True)
normal=d.styles["Normal"]; font(normal.font,12); rf(normal); normal.paragraph_format.alignment=WD_ALIGN_PARAGRAPH.JUSTIFY; normal.paragraph_format.line_spacing=1.5; normal.paragraph_format.space_after=Pt(24)
for nm,sz in (("Title",22),("Heading 1",16),("Heading 2",14),("Heading 3",12)):
    st=d.styles[nm]; font(st.font,sz,nm!="Title"); rf(st); st.font.color.rgb=RGBColor(0,0,0); st.paragraph_format.keep_with_next=True
for nm in ("List Bullet","List Number"):
    st=d.styles[nm]; font(st.font,12); rf(st); st.paragraph_format.line_spacing=1; st.paragraph_format.space_after=Pt(0)
set_update(d)

# Cover: follow the supplied cover-page sequence while keeping the confirmed title
# and the report-wide monochrome requirement. Submission date remains blank.
for _ in range(1): para(d,"",after=8)
para(d,"A",15,WD_ALIGN_PARAGRAPH.CENTER,0,bold=True)
para(d,"FINAL PROJECT REPORT",18,WD_ALIGN_PARAGRAPH.CENTER,0,bold=True)
para(d,"on",15,WD_ALIGN_PARAGRAPH.CENTER,0,bold=True)
para(d,TITLE,18,WD_ALIGN_PARAGRAPH.CENTER,12,bold=True)
para(d,"Prepared by",12,WD_ALIGN_PARAGRAPH.CENTER,3,bold=True)
for n,i in TEAM: para(d,f"{n} — {i}",12,WD_ALIGN_PARAGRAPH.CENTER,2)
para(d,"Under the guidance of",12,WD_ALIGN_PARAGRAPH.CENTER,2,before=8)
para(d,GUIDE,12,WD_ALIGN_PARAGRAPH.CENTER,1,bold=True)
para(d,"Assistant Professor",11,WD_ALIGN_PARAGRAPH.CENTER,6)
para(d,"Submitted to",12,WD_ALIGN_PARAGRAPH.CENTER,2,bold=True)
para(d,"Charotar University of Science & Technology",12,WD_ALIGN_PARAGRAPH.CENTER,1)
para(d,"Degree of Bachelor of Technology in Computer Engineering",12,WD_ALIGN_PARAGRAPH.CENTER,1)
para(d,"CE363: Project-III | Semester 5 | Academic Year 2026–2027",12,WD_ALIGN_PARAGRAPH.CENTER,5,bold=True)
logo=FIGURES/"charusat-logo-monochrome.png"
if logo.exists():
    p=d.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_after=Pt(4); p.paragraph_format.line_spacing=1
    p.add_run().add_picture(str(logo),width=Inches(3.2))
para(d,"DEPARTMENT OF COMPUTER ENGINEERING",12,WD_ALIGN_PARAGRAPH.CENTER,2,bold=True)
para(d,"Devang Patel Institute of Advance Technology and Research (DEPSTAR)",11,WD_ALIGN_PARAGRAPH.CENTER,1,bold=True)
para(d,"Faculty of Technology & Engineering, CHARUSAT | Changa, Gujarat",11,WD_ALIGN_PARAGRAPH.CENTER,1)
para(d,"Submission Date: __________________",11,WD_ALIGN_PARAGRAPH.CENTER,0,before=3)

# Certificate pages, one for each group member
s=d.add_section(WD_SECTION.NEW_PAGE); chrome(s,True)
for ix,(name,roll) in enumerate(TEAM):
    if ix: d.add_page_break()
    front_heading(d,"CERTIFICATE",16)
    para(d,f"This is to certify that the report entitled “{TITLE}” is a bonafied work carried out by {name} ({roll}) under the guidance and supervision of {GUIDE} for the subject Project-III (CE363) of 5th Semester of Bachelor of Technology in Computer Engineering at Devang Patel Institute of Advance Technology and Research (DEPSTAR), Faculty of Technology & Engineering (FTE) – CHARUSAT, Gujarat.",13,after=24)
    d.paragraphs[-1].runs[0].font.name="Garamond"
    para(d,"To the best of my knowledge and belief, this work embodies the work of the candidate himself, has duly been completed, and fulfils the requirement of the ordinance relating to the B.Tech. Degree of the University and is up to the standard in respect of content, presentation and language for being referred to the examiner.",13,after=26)
    d.paragraphs[-1].runs[0].font.name="Garamond"
    para(d,"Under the supervision of,",12,WD_ALIGN_PARAGRAPH.LEFT,3)
    t=d.add_table(rows=1,cols=2); t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.autofit=False
    for c,w in zip(t.rows[0].cells,(3.1,3.1)): c.width=Inches(w); c.text=""; c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.TOP; cell_border(c,0)
    lines=((GUIDE,"Assistant Professor","Department of Computer Engineering","DEPSTAR, CHARUSAT-Changa.","Signature: __________________","Date: __________________"),
           ("Head of Department","Name: __________________","Department of Computer Engineering","DEPSTAR, CHARUSAT-Changa.","Signature: __________________","Date: __________________"))
    for c,ls in zip(t.rows[0].cells,lines):
        for j,x in enumerate(ls):
            p=c.paragraphs[0] if j==0 else c.add_paragraph(); p.paragraph_format.space_after=Pt(3); p.paragraph_format.line_spacing=1
            r=p.add_run(x); font(r.font,12,j==0,name="Garamond")
    para(d,"Devang Patel Institute of Advance Technology and Research (DEPSTAR)",12,WD_ALIGN_PARAGRAPH.CENTER,3,bold=True,before=30)
    d.paragraphs[-1].runs[0].font.name="Palatino Linotype"
    para(d,"Faculty of Technology & Engineering, CHARUSAT | Changa, Gujarat",12,WD_ALIGN_PARAGRAPH.CENTER,0)
    d.paragraphs[-1].runs[0].font.name="Palatino Linotype"

# Declaration
s=d.add_section(WD_SECTION.NEW_PAGE); chrome(s)
front_heading(d,"DECLARATION BY THE CANDIDATES",16)
para(d,f"We hereby declare that the project report entitled “{TITLE}” submitted by us to Devang Patel Institute of Advance Technology and Research (DEPSTAR), Changa, in partial fulfilment of the requirements for the award of the degree of B.Tech. Computer Engineering, from the Department of Computer Science & Engineering, DEPSTAR, FTE, is a record of bonafide CE363: Project-III carried out by us under the guidance of {GUIDE}. We further declare that the work carried out and documented in this project report has not been submitted anywhere else, either in part or in full, and that it is the original work for the award of any other degree or diploma in this institute or any other institute or university.",after=24)
for n,i in TEAM:
    para(d,"Signature of the candidate: ______________________________",13,WD_ALIGN_PARAGRAPH.CENTER,3,before=16)
    d.paragraphs[-1].runs[0].font.name="Garamond"
    para(d,f"{n} ({i})",13,WD_ALIGN_PARAGRAPH.CENTER,10,bold=True)
    d.paragraphs[-1].runs[0].font.name="Garamond"
para(d,"This is to certify that the above statement made by the candidates is correct to the best of my knowledge.",13,after=8,before=8)
d.paragraphs[-1].runs[0].font.name="Garamond"
para(d,f"{GUIDE}, Assistant Professor",12,after=4,bold=True)
para(d,"Signature: ____________________________________\nDate: _________________________________________",12,after=0,line=1)

# Automatic table of contents; Word refresh is enabled in settings.
d.add_page_break(); front_heading(d,"TABLE OF CONTENTS",16); toc(d)

# Abstract
d.add_page_break(); front_heading(d,"ABSTRACT",16)
para(d,"Placement notices can scatter eligibility, package, role and deadline details across messages and files. PlaceIntel organizes placement opportunities in a searchable web catalogue built with React and TypeScript, an Express API, Prisma and PostgreSQL. The source implements role-gated administration, placement filters, a profile-based Fit Score and descriptive analytics. A separate FastAPI code tree contains PDF extraction, semantic chunking, Gemini embeddings, pgvector retrieval and grounded answer generation; Docker Compose still launches a placeholder chatbot, so end-to-end RAG behavior is not established. Verification for this revision includes three API request assertions, nine deterministic unit tests and three placeholder-contract tests, alongside successful API/web builds and Prisma schema checks. Database-backed workflows, container startup, Python RAG tests and genuine application screenshots remain unverified. The report therefore distinguishes implemented code from demonstrated runtime behavior and identifies integration work for the next iteration.",after=0)

# Chapter 1
chapter(d,1,"Introduction")
h(d,"1.1 BACKGROUND AND PROBLEM",2); h(d,"1.1.1 Placement Information in the Student Workflow",3)
para(d,"A campus placement notice may contain a company, role, compensation, deadline, academic cutoff, eligible branches, required skills and selection steps. Those facts can arrive in different emails, attachments and forwarded messages. Students then search across several sources and compare information manually. The PlaceIntel Software Requirements Specification (SRS) frames this fragmented information as the project problem. The repository implements a structured catalogue in which company and placement records can be queried through a web interface.")
h(d,"1.1.2 Problem Statement",3)
para(d,"The project addresses the difficulty of finding and comparing placement information when notices are distributed across separate messages and files. The system is intended to maintain a searchable source of structured opportunities, show student-specific compatibility signals and summarize the available dataset. Source code confirms implementation elements for these functions, but no complete system demonstration or deployment evidence was available during this report preparation.")
h(d,"1.2 MOTIVATION AND OBJECTIVES",2)
para(d,"The motivation is to reduce repetitive notice searching and make recorded eligibility details easier to inspect. The platform keeps structured placement attributes in a relational model and retains attachment and description fields for notice context. Its Fit Score is a compatibility aid; it is not a hiring decision, probability of selection or substitute for official eligibility rules.")
for x in ["Provide student and administrator views for placement information.","Maintain company, placement, branch and skill data in PostgreSQL through Prisma models.","Support placement search and structured filters for relevant attributes.","Calculate and explain a profile-to-placement Fit Score from branch, CGPA and skills.","Present descriptive counts and distributions from stored placement records.","Explore grounded natural-language question answering over placement notices, while keeping its current integration status explicit."]: bullet(d,x)
h(d,"1.3 PROPOSED APPROACH AND METHODOLOGY",2)
para(d,"The SRS describes an iterative waterfall model and a semester schedule. These are project planning statements, not verified records of how the team executed each stage. The repository shows a layered implementation: a React/Vite client [13] sends API requests to an Express service; Prisma maps application records to PostgreSQL; and a separate FastAPI package [11] contains AI-oriented ingestion and retrieval code. The Docker Compose configuration [1] chooses apps/chatbot, which is not the substantial chatbot/app pipeline. This report therefore describes implementation from code and labels unexecuted behavior as unverified.")
h(d,"1.4 SCOPE AND BOUNDARIES",2); h(d,"1.4.1 Included in the Semester 5 Codebase",3)
para(d,"Repository code includes authentication and role-gated API routes, company and placement records, branch and skill relationships, placement search filters, profile operations, Fit Score calculation, descriptive statistics, a web analytics view, PDF notice forwarding and separate chatbot implementations. Three HTTP assertions and nine deterministic unit tests passed; database-backed and deployed workflows remain to be verified.")
h(d,"1.4.2 Boundaries and Exclusions",3)
para(d,"The repository does not establish automatic ingestion from Gmail or Google Groups. The SRS lists automated email ingestion and cloud deployment as future enhancements. The current Compose-launched chatbot is a placeholder; the RAG pipeline lives in a separate code tree and is not exposed by the active chatbot target. No live deployment, populated-dataset analysis, user acceptance study, accuracy result or performance measurement is claimed.")
h(d,"1.5 STAKEHOLDERS AND CONTRIBUTIONS",2)
cap(d,"Table 1.1   PlaceIntel Stakeholders",True)
table(d,["Stakeholder","Role in the system or project"],[
("Student","Searches placement listings, reviews details, profile compatibility and descriptive analytics."),
("Administrator","Maintains company, placement, branch and skill records; access is guarded in relevant API routes."),
("Placement stakeholders","Provide or validate notices and eligibility information; their operational participation is not evidenced in this repository inspection."),
("Project team","Authors listed on the cover and declaration. Individual task allocation is not documented here."),
("Internal guide",GUIDE+", Assistant Professor; signatures and approval dates remain blank.")],[1.6,4.4],10)
para(d,"The implementation contributions described in this report are repository-level modules, not an attribution of individual work. The team can add verified contribution details later if the department requires them.")
h(d,"1.6 REPORT ORGANIZATION",2)
para(d,"Chapter 2 reviews job-posting recommendation, dense retrieval and retrieval-augmented generation research. Chapter 3 analyzes users, requirements and constraints. Chapter 4 identifies technologies in the repository. Chapter 5 documents the architecture, data model and algorithms. Chapter 6 records test evidence. Chapter 7 reserves space for actual application captures. Chapter 8 identifies repository-supported limitations, and Chapter 9 summarizes the implementation and future scope.")

# Chapter 2
chapter(d,2,"Literature Review")
h(d,"2.1 ONLINE JOB AND PLACEMENT DISCOVERY",2)
para(d,"Online job boards organize vacancies and provide search or recommendation interfaces. Elsafty, Riedl and Biemann study dense document representations for ranking job advertisements by similarity in a large-scale job recommendation system; their evaluation combines an offline dataset derived from interactions with an online A/B test [2]. Their study is relevant because it shows how representations of job postings can support discovery. PlaceIntel uses explicit placement attributes and filters in its main application. Its Fit Score is a deterministic rule-based compatibility calculation, not a learned model and not the dense job-ranking method evaluated in that paper. No comparative experiment between PlaceIntel and an employment portal was conducted.")
h(d,"2.2 STRUCTURED RECORDS AND NOTICE CONTENT",2)
para(d,"Placement notices combine structured facts, such as deadlines and cutoffs, with free-form conditions. A relational representation makes fields such as companies, placements, branches and skills separately queryable, while attachment metadata and description text preserve source context. PlaceIntel models these relations in Prisma [10] and PostgreSQL [9]. That design supports explicit filtering, but data quality depends on accurate entry and maintenance. Missing or outdated source information remains a risk; the schema cannot itself verify the truth of a notice.")
para(d,"The main catalogue and filters use relational fields and mappings. In parallel, the separate chatbot implementation includes document extraction and vector retrieval for text that is not fully represented by structured columns. Combining these approaches can preserve precise filters while enabling semantic retrieval, but the boundary between them must be integrated and tested. PlaceIntel’s current deployment configuration does not establish that combined path as operational.")
h(d,"2.3 DENSE RETRIEVAL AND EMBEDDINGS",2)
para(d,"Dense retrieval encodes a query and passages as vectors so semantically related text can be retrieved even when their wording differs. Karpukhin et al. describe Dense Passage Retrieval for open-domain question answering and compare its dual-encoder retriever with a Lucene BM25 baseline [5]. Reimers and Gurevych introduce Sentence-BERT, which produces sentence embeddings that can be compared using cosine similarity [14]. These studies explain the general retrieval pattern; PlaceIntel’s source code instead calls the Google GenAI embedding API [3] and performs a PostgreSQL vector-distance query using pgvector [8]. The papers do not establish the accuracy of PlaceIntel’s embeddings or retrieval results.")
para(d,"Approximate nearest-neighbor indexing can reduce search work for large vector sets. Malkov and Yashunin describe the hierarchical navigable small-world graph (HNSW) approach [7]. The inspected PlaceIntel SQL orders chunks by the pgvector cosine-distance operator, but no HNSW or IVFFlat index declaration was found in the checked migrations or initialization SQL. This report therefore does not claim that PlaceIntel uses HNSW or measured approximate-search performance.")
h(d,"2.4 RETRIEVAL-AUGMENTED GENERATION",2)
para(d,"Retrieval-augmented generation (RAG) combines external retrieved evidence with a language-model response. Lewis et al. frame a generator as parametric memory and a dense vector index as non-parametric memory, and evaluate RAG models on knowledge-intensive tasks [6]. This architecture is relevant to placement information because source notices can change more often than a model’s pretrained knowledge. Retrieval can expose source passages to the generator, but it does not guarantee a correct answer: retrieval can miss evidence, extracted text can be incomplete and generated answers can still be unsupported.")
para(d,"The separate PlaceIntel RAG code includes PDF extraction, semantic section chunking, Gemini embeddings [3], vector similarity filtering, a context selector, a prompt that instructs the generator to use only supplied context, source construction, and a primary/fallback model router. The Compose target is a placeholder, so these components cannot be represented as a tested integrated feature. Rau et al. describe BERGEN as a framework for systematic and reproducible evaluation of RAG configurations and metrics [12]. Their work reinforces why source-code presence is insufficient: retrieval and answer quality require an explicit evaluation set and recorded outcomes, neither of which is available here.")
h(d,"2.5 RELEVANCE TO PLACEINTEL",2)
cap(d,"Table 2.1   Research Relevance and Project Limitations",True)
table(d,["Research area","Relevant lesson","PlaceIntel connection and limit"],[
("Job-posting recommendation [2]","Representations can help users explore similar postings; evaluation should include offline and online evidence.","Main catalogue uses structured filters; Fit Score is a rule-based indicator. No ranking benchmark or user study is available."),
("Dense passage retrieval [5]","A query encoder and passage encoder can retrieve semantic contexts.","Separate chatbot uses embeddings and PostgreSQL distance queries; its integrated behavior is unverified."),
("Sentence embeddings [14]","Cosine similarity can compare dense sentence representations.","AI code requests Gemini embeddings [3]. PlaceIntel does not claim an SBERT implementation."),
("RAG [6]","Retrieved evidence can condition generated answers and can be inspected.","Prompt and source-builder code exist in a disconnected tree. Grounded answers are not claimed as working."),
("RAG evaluation [12]","Systematic metrics and reproducible test configurations are needed.","No retrieval recall, answer accuracy, groundedness score or latency measurement is reported.")
],[1.25,2.0,2.75],9.2)

# Chapter 3
chapter(d,3,"System Analysis")
h(d,"3.1 EXISTING PROBLEM AND PROPOSED SYSTEM",2)
para(d,"The SRS identifies scattered placement messages and attachments as the current information problem. PlaceIntel’s proposed response is a managed web catalogue in which administrators record placement data and students search the stored opportunities. The application code supports search and relational filters; an administrator-facing interface and role-guarded write routes are present. No field study of the existing process or measured time savings is available, so benefits are design goals rather than measured outcomes.")
h(d,"3.2 USER WORKFLOWS",2)
para(d,"In the student workflow, a user signs in, searches or filters stored opportunities, opens a placement record and can request a profile-based Fit Score. Administrators maintain companies, placements, branches and skills through role-gated API routes. These are source-supported paths; they have not been observed in a live user session.")
cap(d,"Table 3.1   User Roles and System Responsibilities",True)
table(d,["Role","Workflow responsibility","Implementation evidence"],[
("Student","Search, filter, inspect eligibility and maintain profile data.","Student pages and protected API routes exist; live workflow was not demonstrated."),
("Administrator","Maintain company, placement and related lookup data.","Company, placement, branch and skill writes require the ADMIN role in API routes."),
("Placement stakeholders","Supply or confirm the authoritative notice content.","Operational participation is not recorded in the repository or supplied evidence.")
],[1.05,2.2,2.75])
h(d,"3.3 FUNCTIONAL REQUIREMENTS AND IMPLEMENTATION STATUS",2)
cap(d,"Table 3.2   Requirements, Source Status and Execution Evidence",True)
table(d,["ID","Requirement","Source implementation","Execution evidence"],[
("FR-01","Authentication and role-aware access","Public registration assigns STUDENT; admin-only guards protect company, placement, branch and skill writes.","Unit policy checks PASS; live protected-route and database checks remain unverified."),
("FR-02","Maintain company and placement records","Routes, validation, transactional placement relation updates and Prisma models exist.","Database-backed CRUD NOT RUN."),
("FR-03","Filter placements","Search, skill, branch, package, year and status filters are implemented in the controller.","Filter integration cases NOT RUN."),
("FR-04","Calculate Fit Score","Deterministic utility and authenticated endpoint exist.","Five Fit Score unit cases PASS; endpoint/database checks NOT RUN."),
("FR-05","Summarize placement data","Stats aggregation and analytics view exist.","Populated-data result NOT RUN."),
("FR-06","Answer questions with notice evidence","RAG code is present in chatbot/app; Compose starts placeholder apps/chatbot.","Disconnected integration NOT VERIFIED."),
("FR-07","Upload and ingest notice PDFs","API upload/forward route and separate ingestion router exist.","Compose target has no ingestion route; NOT VERIFIED.")
],[.48,1.48,2.15,1.89])
h(d,"3.4 NON-FUNCTIONAL REQUIREMENTS AND CONSTRAINTS",2)
para(d,"The SRS sets response-time and ease-of-use targets for its expected project dataset. Those targets are requirements, not measurements. No response-time, load, usability, availability or accuracy result was provided. The system depends on PostgreSQL, valid runtime configuration and, for the separate AI pipeline, Google Gemini credentials and API access. Compose defines PostgreSQL, API and placeholder chatbot; the frontend is started separately.")
h(d,"3.5 ASSUMPTIONS AND DATA LIMITS",2)
for x in ["Placement notices are entered by an administrator; no verified email-group ingestion is implemented in the active Compose system.","Package, deadline, branch and eligibility values depend on accurate source entry and can be missing or changed by the employer.","Fit Score is a compatibility indicator, not a selection probability.","Analytics describe stored records and do not forecast hiring.","The SRS is a requirements document, not evidence that every requirement is complete or deployed."]: bullet(d,x)
h(d,"3.6 ACCEPTANCE CRITERIA AND CURRENT EVIDENCE",2)
para(d,"Acceptance requires that each behavior be exercised against a controlled environment and its expected result recorded. Only the request-level API checks in Chapter 6 have reported execution results. CRUD persistence, filter correctness, Fit Score edge cases, analytics arithmetic, and integrated notice ingestion/chat behavior remain unexecuted or unverified; they are not treated as accepted requirements.")
h(d,"3.7 FEASIBILITY",2)
para(d,"Technical feasibility is supported at code level by the web, API, database and container configuration. Runtime readiness is only partially evidenced by narrow API tests. Operational feasibility, data-entry effort, user adoption and economic feasibility were not measured. The SRS contains an iterative-waterfall plan and schedule, but no actual milestone log was supplied.")

# Chapter 4
chapter(d,4,"Technology Stack")
h(d,"4.1 VERIFIED STACK",2)
para(d,"This inventory is based on manifests, configuration and imports. It identifies technologies in the repository; it does not imply deployment or successful operation.")
cap(d,"Table 4.1   Verified Technology Stack",True)
table(d,["Layer","Technology found","Responsibility and evidence limit"],[
("Web client","React 19, TypeScript, Vite, React Router, Axios, Tailwind CSS, React Markdown.","Routes, views, contexts, API clients and styles are under apps/web. Analytics bars use ordinary HTML/CSS; no Chart.js or Recharts dependency was found."),
("API","Node.js, Express 5, TypeScript, Zod, bcrypt, JWT, pg driver.","Routes handle auth, profiles, placements, companies, branches, skills, stats and chat. Only three foundation tests were executed."),
("ORM/schema","Prisma 7 and @prisma/adapter-pg.","Prisma schema defines models; five SQL migration directories exist. No migration was applied for this report."),
("Relational database","PostgreSQL 15 via pgvector/pgvector:pg15.","Stores structured records; Compose exposes host port 5433. No live database content was inspected."),
("Vector extension","pgvector [8].","Initial migration enables vector; PlacementChunk.embedding is unsupported and nullable. It supplements relational storage."),
("AI code tree","Python, FastAPI [11], PyMuPDF, psycopg2, Google Gen AI SDK.","Listed/imported in separate chatbot/app. Compose instead builds apps/chatbot; calls were not verified."),
("Model configuration","Gemini embedding [3] and generation [4] calls in chatbot/app.","Defaults are gemini-embedding-001, gemini-3.6-flash and gemini-3.5-flash-lite; environment can override them. Configured names are not evidence of successful calls or availability."),
("Containers","Docker Compose [1] and Dockerfiles.","Compose starts PostgreSQL, Express API and apps/chatbot. It does not start the web client; active chatbot package is a placeholder.")
],[1.12,1.85,3.03],8.8)
h(d,"4.2 TECHNOLOGY RESPONSIBILITIES",2)
para(d,"React and TypeScript fit a multi-view client because page composition and typed request/response code can be kept at the presentation layer; Axios keeps those calls pointed at the REST API. Express and Zod place request routing and selected input checks in the service layer, while Prisma centralizes the current relational model and query construction. PostgreSQL is suited to the structured company, placement and join data that drive exact filters. pgvector extends that database for notice embeddings, but the Prisma field is declared Unsupported and the separate AI package uses its own database access code. FastAPI groups the Python extraction, retrieval and generation modules as an independent service; its architectural value depends on aligning its deployment target and contracts with the API. Docker Compose provides a local database/API/chatbot topology, but it omits the web client and selects the placeholder chatbot. These choices form a layered design in source; the full system has not been verified as a deployed application.")
h(d,"4.3 TECHNOLOGY LIMITATIONS",2)
para(d,"The separate RAG package is not wired into Compose; Section 5.8 describes the remaining service and schema boundary. Configuration and dependency manifests show intended technology choices, not external API success or deployment.")

# Chapter 5
chapter(d,5,"System Design")
h(d,"5.1 ARCHITECTURE",2)
para(d,"The source separates the browser, API, relational database and AI code. Compose starts the API and a placeholder chatbot; the substantial RAG service remains a separate code tree.")
cap(d,"Table 5.1   Runtime Components and Integration Status",True)
table(d,["Component","Flow","Responsibility / status"],[
("Student/admin browser","Browser → React/Vite","Student and admin views; web service starts separately."),
("React client","REST/JSON → Express API","Listings, details, profile, administration, analytics, assistant screens."),
("Express API","Prisma/SQL → PostgreSQL","Authentication, validation, filters, Fit Score, stats; forwards /api/chat."),
("PostgreSQL 15 + pgvector","Relational records + optional vector field","Structured placement data is authoritative."),
("Compose chatbot target","API → apps/chatbot","Placeholder /chat endpoint; not the RAG pipeline."),
("Separate chatbot/app","PDF → chunks → embedding; query → retrieval → context → Gemini","Substantial implementation exists but is not Compose target; end-to-end unverified.")
],[1.45,2.0,2.55],9.2)
fig=architecture_figure(); p=d.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before=Pt(24); p.paragraph_format.space_after=Pt(0); p.paragraph_format.keep_with_next=True; p.add_run().add_picture(str(fig),width=Inches(6.02)); cap(d,"Fig. 5.1   PlaceIntel Architecture and Chatbot Integration Boundary")
h(d,"5.2 FRONTEND AND API FLOW",2)
para(d,"React Router selects student or administrator views, and Axios API services send requests to Express. For a Fit Score request, the authenticated route reads the JWT subject, fetches the student profile and placement requirements through Prisma, then passes those values to the calculation utility. Figure 5.2 records this source-level request order; it does not represent an executed end-to-end trace.")
fig=sequence_figure(); p=d.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before=Pt(24); p.paragraph_format.space_after=Pt(0); p.paragraph_format.keep_with_next=True; p.add_run().add_picture(str(fig),width=Inches(6.02)); cap(d,"Fig. 5.2   Fit Score Request Sequence")
cap(d,"Table 5.2   API Endpoint Groups and Access Controls",True)
table(d,["Endpoint group","Purpose","Access evident in routes"],[
("/api/auth/register, /api/auth/login; /api/login","Register, authenticate, return identity.","Public registration assigns STUDENT; no self-service admin assignment."),
("/api/companies","List/retrieve; create/update/delete.","Reads authenticated; writes admin-gated."),
("/api/placements","List/search/retrieve; create/update/delete.","Reads authenticated; writes admin-gated."),
("/api/placements/:id/fit-score","Calculate current student Fit Score.","Authenticated."),
("/api/placements/:id/notice","Receive PDF notice.","Admin-gated API; downstream ingestion target unverified."),
("/api/branches and /api/skills","List and maintain lookup records.","Reads authenticated; writes require ADMIN."),
("/api/profile","Read/update profile.","Authenticated."),
("/api/stats","Return descriptive aggregates.","Authenticated."),
("/api/chat","Forward question/session to AI service.","Authenticated; integration unverified.")
],[1.8,2.5,1.7],8.7)
h(d,"5.3 AUTHENTICATION AND AUTHORIZATION",2)
para(d,"The auth controller hashes passwords with bcrypt and signs one-day JWTs. Middleware verifies Bearer tokens and attaches userId and role. Public self-registration always creates a STUDENT; company, placement, branch and skill writes require requireAdmin. The API now requires an externally configured random JWT secret of at least 32 characters and rejects blank/example placeholders. Core policy and secret-configuration unit tests passed; database-backed login and HTTP authorization coverage remain unverified. A controlled administrator-provisioning process is not documented in the repository. Docker Compose still contains fixed local PostgreSQL credentials; replace them with externally managed values before non-local deployment.")
h(d,"5.4 DATABASE DESIGN",2)
para(d,"Prisma models [10] describe users, companies, placements, branches, skills, attachments, placement chunks and chat sessions/messages. StudentSkill, PlacementSkill and PlacementBranch are explicit many-to-many join models. Migrations enable pgvector and add drive date, chunk metadata and attachment hash changes. The current schema differs from the SRS dictionary, so the implementation schema is used here.")
entity_caption=cap(d,"Table 5.3   Principal Data Entities and Purpose",True)
entity_caption.paragraph_format.page_break_before=True
table(d,["Model","Selected attributes / relations","Purpose"],[
("User","email, passwordHash, role, name, rollNo, cgpa, branchId, skills, sessions","Student/admin identity and profile."),
("Company","name, sector, website, description, location, size, foundedYear","Organization associated with placements."),
("Placement","companyId, position, minPackage, maxPackage, deadline, driveDate, cgpaCutoff, status","Opportunity and structured conditions."),
("Branch","name, code, degree","Branch linked to users and eligible placements."),
("Skill","name","Skill taxonomy linked to students and placements."),
("StudentSkill / PlacementSkill / PlacementBranch","Composite entity IDs","Many-to-many profile, requirement and eligibility mappings."),
("Attachment","placementId, filePath, fileType, fileHash","Notice-file metadata."),
("PlacementChunk","attachmentId, chunkText, embedding, pageNumber, chunkIndex","Extracted notice passages and optional vector."),
("ChatSession / ChatMessage","userId, role, content, createdAt","Conversation history schema.")
],[1.4,2.65,1.95],9)
h(d,"5.4.1 Entity Relationships",3)
para(d,"The relationship summary follows Prisma model foreign keys and cardinalities. Join models are shown explicitly.")
cap(d,"Table 5.4   Entity Relationships in the Current Prisma Schema",True)
table(d,["Relationship","Cardinality","Key path"],[
("Branch → User","One to zero or more","User.branchId → Branch.id (nullable)."),
("Company → Placement","One to zero or more","Placement.companyId → Company.id."),
("Placement ↔ Branch","Many-to-many","PlacementBranch(placementId, branchId)."),
("Placement ↔ Skill","Many-to-many","PlacementSkill(placementId, skillId)."),
("User ↔ Skill","Many-to-many","StudentSkill(userId, skillId)."),
("Placement → Attachment","One to zero or more","Attachment.placementId → Placement.id."),
("Attachment → PlacementChunk","One to zero or more","PlacementChunk.attachmentId → Attachment.id."),
("User → ChatSession → ChatMessage","One-to-many at each step","ChatSession.userId; ChatMessage.sessionId.")
],[1.75,2.1,2.15])
para(d,"Figure 5.3 visualizes the same schema paths, including the three composite-key join models. It represents the Prisma declarations and migrations, not a reverse-engineered live database instance.")
landscape_page(d)
fig=erd_figure(); p=d.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before=Pt(6); p.paragraph_format.space_after=Pt(0); p.paragraph_format.keep_with_next=True; p.add_run().add_picture(str(fig),width=Inches(8.0)); cap(d,"Fig. 5.3   Current Prisma Entity–Relationship Model")
portrait_page(d)
h(d,"5.5 PLACEMENT SEARCH AND FILTERING",2)
para(d,"The placement controller composes database filters for company or position text, skill names, branch name, package range, year and status. Skill and branch filters traverse mapping relations. Package filtering handles a minimum with no maximum. Year filtering checks drive date and falls back to deadline when drive date is null. These rules are confirmed by source inspection but were not run against sample data.")
h(d,"5.6 FIT SCORE LOGIC",2)
para(d,"The utility returns a score and explanation. Missing CGPA/branch or a mismatch against a non-empty allowed-branch list returns zero and ineligible. Otherwise CGPA contributes up to 40 points on the 0–10 scale and matched skills up to 60; an empty skill list receives all 60 points. Falling below the CGPA cutoff marks the result ineligible while retaining the weighted score. This heuristic is not a selection probability.")
para(d,"Score = round((Student CGPA ÷ 10 × 40) + (Matched required skills ÷ Required skills × 60))",12,WD_ALIGN_PARAGRAPH.CENTER,24,before=24,italic=True)
para(d,"When no skills are required, the implementation uses 60 for the skill term. Input validation is expected to keep CGPA within 0–10; the utility itself does not clamp values.")
fit_caption=cap(d,"Table 5.5   Illustrative Fit Score Calculation and Edge Cases",True)
fit_caption.paragraph_format.page_break_before=True
table(d,["Case","Inputs","Calculated result","Interpretation"],[
("Illustrative eligible profile","CGPA 8.0; eligible branch; 3 of 4 skills matched; cutoff 7.0","32 + 45 = 77; eligible","Illustration from the formula only; not a measured user result."),
("Below CGPA cutoff","CGPA 6.5; cutoff 7.0; branch matches; 2 of 4 skills matched","26 + 30 = 56; ineligible","Score is still calculated although eligibility is false."),
("No required skills","CGPA 8.0; branch matches; no placement skills","32 + 60 = 92; cutoff decides eligibility","Code assigns all 60 skill points when the requirement list is empty."),
("Missing profile or branch mismatch","CGPA or branch absent; or branch not in a non-empty allowed list","0; ineligible","The function returns before weighted components are computed.")
],[1.12,1.78,1.35,1.75])
h(d,"5.7 ANALYTICS",2)
para(d,"The /api/stats controller counts companies and placements, forms package bands, counts skill and branch demand, summarizes placements by deadline year and calculates a mean package proxy for each deadline year. The proxy uses maxPackage when truthy, otherwise minPackage or zero; it is not a mean across package intervals. The controller also counts company participation and returns up to five upcoming drives by drive date. The frontend draws bar-like indicators with HTML/CSS, not an external chart library. No populated-data output was supplied.")
h(d,"5.8 CHATBOT DATA AND GENERATION DESIGN",2)
para(d,"The separate chatbot/app code contains PDF ingestion and query paths. Ingestion fingerprints PDFs, extracts page text with PyMuPDF, cleans and chunks text, requests Gemini embeddings and stores chunk/page data through PostgreSQL access code. Query handling combines structured and vector retrieval, applies a similarity threshold, selects up to five chunks, builds a context-limited prompt, calls a model router and constructs notice/page references. These are code-level capabilities, not a verified deployed flow.")
landscape_page(d)
fig=rag_figure(); p=d.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before=Pt(6); p.paragraph_format.space_after=Pt(0); p.paragraph_format.keep_with_next=True; p.add_run().add_picture(str(fig),width=Inches(8.2)); cap(d,"Fig. 5.4   RAG Code Pipeline and Compose Integration Boundary")
portrait_page(d)
para(d,"Docker Compose builds apps/chatbot. This service remains a placeholder: its response now follows the API answer/sources shape, but it performs no retrieval, persistence or source attribution and exposes no PDF ingestion route. The API forwards the authenticated userId. The separate chatbot/app implementation remains outside the Compose topology, and its structured retriever queries Placement.ctc while Prisma defines minPackage/maxPackage. RAG answers, ingestion and source citations are therefore not verified end to end.")

# Chapter 6 with landscape execution evidence
chapter(d,6,"Testing")
h(d,"6.1 TEST METHOD",2)
para(d,"The API uses Vitest and Supertest; deterministic Fit Score, role-policy, profile-validation and secret-configuration checks use unit tests. Web production compilation, API type checking/build, Prisma validation/generation and Compose configuration were also run. Python modules were syntax-compiled, but pytest and PDF extraction dependencies are absent in this environment. Docker startup and database-backed flows require a running container/database and remain unverified.")
landscape_page(d)
h(d,"6.2 EXECUTED CHECKS AND RESULTS",2)
cap(d,"Table 6.1   Executed Commands, Expected Results and Outcomes",True)
table(d,["Check","Command and environment","Expected result","Actual result","Status"],[
("API-01–03","pnpm --dir apps/api exec vitest run tests/api.test.ts; Windows, local Node/Vitest.","Three assertions: health 200, missing-token route 401, malformed login 400.","3 tests passed. Run required local-network permission after sandboxed loopback was denied before assertions.","PASS"),
("UNIT-01–09","pnpm --filter @placeintel/api exec vitest run tests/core.test.ts.","Fit Score cases, ADMIN signup rejection, requireAdmin, profile name validation, JWT secret requirement.","Nine unit assertions passed; no database or external service used.","PASS"),
("API-TYPE","pnpm --filter @placeintel/api exec tsc --noEmit -p tsconfig.json.","API TypeScript type check succeeds.","Exit 0; no diagnostics.","PASS"),
("API-BUILD","pnpm --filter @placeintel/api build.","Production JavaScript emitted under apps/api/dist.","Exit 0 after scoping production TypeScript inputs to src/.","PASS"),
("WEB-BUILD","pnpm --filter @placeintel/web build.","TypeScript check and Vite production build succeed.","Exit 0; Vite reports a 589 kB minified JavaScript chunk warning.","PASS"),
("DB-SCHEMA","pnpm exec prisma validate --schema prisma/schema.prisma.","Prisma schema is valid.","Prisma 7.9.1 reports schema valid.","PASS"),
("DB-GENERATE","pnpm --filter @placeintel/api prisma:generate.","Prisma client generation succeeds.","Prisma Client 7.9.1 generated under apps/api/src/generated/client.","PASS"),
("COMPOSE-CHECK","docker compose config --quiet.","Compose file resolves with local environment.","Exit 0; syntax/configuration only, no containers started.","PASS"),
("PY-SYNTAX","python -m compileall -q app ..\\apps\\chatbot\\app (from chatbot/).","Python source parses and compiles.","Exit 0; syntax check only, no tests or runtime behavior established.","PASS"),
("CHAT-CONTRACT","python -m unittest discover -s tests -v (from apps/chatbot/).","Placeholder accepts forwarded identity, reports health and returns answer/sources without claiming retrieval.","3 standard-library unittest cases passed.","PASS"),
("RAG-PYTEST","python -m pytest -q app/api/tests/test_chat.py (from chatbot/).","Three mocked FastAPI chat cases execute.","Not run: this Python environment reports No module named pytest; httpx and PyMuPDF are also unavailable.","NOT VERIFIED"),
("DOCKER-UP","docker compose up --build.","PostgreSQL, API and Compose chatbot start healthy.","Not run: Docker daemon pipe is unavailable. The frontend is not included in Compose.","NOT VERIFIED")
],[1.0,2.55,2.05,3.0,.72])
portrait_page(d)
h(d,"6.3 INTEGRATION COVERAGE",2)
para(d,"The three HTTP assertions cover health, unauthenticated placement access and malformed login input. The nine unit tests exercise the Fit Score formula/edge cases and selected authorization, profile-validation and secret-configuration rules. No isolated PostgreSQL instance was available for CRUD, relation-update, filtering or analytics tests. The RAG API tests are authored as pytest tests, but could not run without pytest and httpx; ingestion scripts require PyMuPDF. Compose YAML validation passed, but no container, browser session, UI capture, user acceptance or performance experiment was executed.")

# Chapter 7 results and actual screenshot placeholders
chapter(d,7,"Results")
h(d,"7.1 VERIFIED RESULTS AVAILABLE",2)
para(d,"The revision passed three API foundation assertions, nine Fit Score/security/profile unit assertions and three placeholder-contract unit tests, along with API type checking and build, the web production build, Prisma validation/client generation and Compose configuration validation. The web bundle build reports a 589 kB minified JavaScript chunk warning. These checks verify code compilation, selected deterministic logic and the placeholder response contract; they do not establish PostgreSQL-backed CRUD, a populated analytics result, container startup, live UI behavior or user acceptance.")
cap(d,"Table 7.1   Evidence Available for Reported Outcomes",True)
table(d,["Evidence level","What the available evidence supports","What it does not establish"],[
("Source inspection","Presence of frontend/API modules, Prisma models, filters, Fit Score logic, analytics aggregation and two chatbot packages.","Successful runtime behavior, completeness, data correctness or user benefit."),
("Recorded execution","Three API request assertions reported passing: health, protected-route rejection and invalid login input.","Database behavior, CRUD, filtering, application workflows, authorization completeness or overall system acceptance."),
("User and operational results","No application screenshots or populated-system artifacts were supplied.","Usability, adoption, placement accuracy, response time, reliability, hiring impact or RAG quality.")
],[1.12,2.55,2.33])
h(d,"7.2 APPLICATION SCREENSHOTS TO BE ADDED",2)
para(d,"Replace each compact evidence space with a genuine capture from the running application. The placeholders are not results or screenshots.")
screens=[
    ("Fig. 7.1   Login Page","Capture the login view; omit credentials."),
    ("Fig. 7.2   Student Dashboard","Capture an authenticated view with non-sensitive test data."),
    ("Fig. 7.3   Placement Listing and Filters","Show a real filter state and returned records."),
    ("Fig. 7.4   Placement Details and Fit Score","Show a real placement and displayed explanation."),
    ("Fig. 7.5   Placement Analytics","Use populated data and identify its period if known."),
    ("Fig. 7.6   Administrator Panel","Show authorized access without secrets or personal data."),
    ("Fig. 7.7   Chatbot","Add only after the Compose service is integrated and verified."),
]
t=d.add_table(rows=4,cols=2); t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.autofit=False
for row in t.rows:
    row._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
    for c in row.cells:
        c.width=Inches(3.0); c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
        cell_border(c,5)
for idx,(title,note) in enumerate(screens):
    c=t.cell(idx//2,idx%2); c.text=""
    p=c.paragraphs[0]; p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before=Pt(5); p.paragraph_format.space_after=Pt(5); p.paragraph_format.line_spacing=1
    r=p.add_run("[REAL SCREENSHOT PLACEHOLDER]"); font(r.font,12,italic=True)
    p=c.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_after=Pt(3); p.paragraph_format.line_spacing=1
    r=p.add_run(title); font(r.font,12,True)
    p=c.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_after=Pt(5); p.paragraph_format.line_spacing=1
    r=p.add_run(note); font(r.font,12)
if len(screens)%2:
    c=t.cell(3,1); c.text=""; cell_border(c,0)

# Chapter 8
chapter(d,8,"Challenges Faced")
h(d,"8.1 ENGINEERING ISSUES AND CORRECTIONS",2)
para(d,"The final source review identified security and workflow gaps and corrected the changes described below. This account is limited to repository changes in this revision; it does not infer personal team history or individual contributions.")
h(d,"8.1.1 Chatbot Service Boundary",3)
para(d,"The substantial RAG modules remain in chatbot/app, while Compose builds apps/chatbot. The placeholder now follows the API answer/sources response shape and the API forwards the authenticated userId, but the Compose service still has no retrieval, persistence, source attribution or ingestion route. The separate structured retriever also queries a package field absent from Prisma Placement. The RAG service boundary remains unintegrated and unverified.")
h(d,"8.1.2 Schema and Authorization Alignment",3)
para(d,"Public registration could accept ADMIN, branch/skill mutations were not restricted to administrators, profile name updates were discarded, placement updates ignored branch/skill relation replacements, and the API Docker build referenced missing generation/start scripts. This revision assigns public registrations STUDENT, applies admin guards to lookup writes, persists profile names and placement relations transactionally, and supplies API build/start/Prisma scripts. A configured random JWT secret is now required; the old development fallback was removed. Unit policy and algorithm tests pass, but database-backed relation and auth flows await an isolated PostgreSQL test environment.")
h(d,"8.1.3 Evidence and Data Limitations",3)
para(d,"The Compose service is still a placeholder; its topology does not launch the separate RAG package or web client. Its fixed local PostgreSQL credentials are not suitable for a non-local deployment. Docker startup could not be exercised because the Docker daemon is unavailable. The Python RAG test environment lacks pytest, httpx and PyMuPDF, and no populated-data, UI, performance or user-acceptance evidence is available. Add verified team challenges and individual contributions only if required by the department.")
h(d,"8.2 NEXT ITERATION",2)
para(d,"The next development cycle should align the service target, API contract and database query assumptions before demonstrating the chatbot. It should run tests against controlled data and retain reproducible outputs and real UI captures. These are recommendations from the source review, not actions claimed as complete.")

# Chapter 9
chapter(d,9,"Conclusion and Future Scope")
h(d,"9.1 CONCLUSION",2)
para(d,"PlaceIntel brings a React/TypeScript client, Express API and Prisma/PostgreSQL model together around a structured placement catalogue. This revision adds consistent administrator gates, deterministic Fit Score and profile/placement update corrections, plus API build and startup scripts. Three API request assertions, nine deterministic unit assertions and three placeholder-contract unit tests pass; API/web builds, Prisma checks and Compose configuration also validate locally. The existing deployment remains only partially verified because no Docker daemon or isolated database was available.")
para(d,"The separate FastAPI RAG implementation remains outside Docker Compose, which launches a placeholder chatbot. The placeholder contract and identity forwarding were aligned, but retrieval, ingestion, persistence and notice-source behavior are not integrated or verified. Fit Score remains a compatibility heuristic and analytics remain descriptive. Future work should integrate and test the RAG service, exercise database-backed workflows, capture genuine UI evidence and evaluate the system with approved data.")
h(d,"9.2 FUTURE SCOPE",2)
for x in ["Integrate the separate RAG service into Compose, align response contracts and database queries, and verify PDF ingestion, grounded answers, source metadata and no-evidence behavior.","Document and implement controlled administrator provisioning; retain the existing role guards and use externally managed JWT and PostgreSQL secrets.","Add authorized placement-email ingestion with duplicate detection, extraction review and administrator approval before publishing facts.","Run database-backed tests for authentication, CRUD, filters, relationships, Fit Score, analytics, chat retrieval and service failures; retain reproducible output.","Capture actual application screens and evaluate usability with students and administrators if approved.","Measure retrieval quality, answer support, latency and reliability on a documented notice dataset before making performance claims.","Consider cloud deployment, managed database, secure attachment storage, backups and repeatable releases after integration and data controls are stable."]: bullet(d,x)
para(d,"These are proposed next steps, not completed features or measured outcomes.")

# References in author-alphabetical order, with an informative note for every source.
refs_heading=h(d,"REFERENCES",1); refs_heading.paragraph_format.page_break_before=True
refs=[
("[1] Docker, Inc., “Docker Compose,” Docker Documentation. [Online]. Available: https://docs.docker.com/compose/. [Accessed: Oct. 22, 2026].","The documentation describes defining and running multi-container applications. It is relevant to the repository’s Compose file, which starts PostgreSQL, the Express API and the placeholder chatbot. The service mapping in the repository determines which implementation actually starts."),
("[2] A. Elsafty, M. Riedl, and C. Biemann, “Document-based Recommender System for Job Postings using Dense Representations,” in Proc. 2018 Conf. North American Chapter of the Association for Computational Linguistics: Human Language Technologies, vol. 3, Industry Papers, New Orleans, LA, USA, Jun. 2018, pp. 216–224, doi: 10.18653/v1/N18-3027.","This paper studies dense representations for ranking job advertisements and reports offline and online evaluation in a large-scale recommendation setting. It provides domain-specific background for job-posting discovery. PlaceIntel does not reproduce this learned recommender and has no comparable experiment."),
("[3] Google AI for Developers, “Embeddings,” Gemini API Documentation. [Online]. Available: https://ai.google.dev/gemini-api/docs/embeddings. [Accessed: Oct. 22, 2026].","The official documentation explains text-embedding requests through the Gemini API and SDKs. It supports the description of the embedding pattern in the separate PlaceIntel chatbot code. It does not prove that PlaceIntel’s configured calls succeeded."),
("[4] Google AI for Developers, “Generating content,” Gemini API Documentation. [Online]. Available: https://ai.google.dev/api/generate-content. [Accessed: Oct. 22, 2026].","This reference documents Gemini content-generation requests and SDK interfaces. It provides authoritative background for generation calls present in the separate chatbot implementation. Project configuration and absent runtime evidence limit claims of successful model use."),
("[5] V. Karpukhin, B. Oguz, S. Min, P. Lewis, L. Wu, S. Edunov, D. Chen, and W.-t. Yih, “Dense Passage Retrieval for Open-Domain Question Answering,” in Proc. 2020 Conf. Empirical Methods in Natural Language Processing, Online, 2020, pp. 6769–6781, doi: 10.18653/v1/2020.emnlp-main.550.","The authors describe a dual-encoder passage retriever and evaluate it on open-domain QA benchmarks. The study explains how dense representations can complement lexical retrieval. Its benchmark results do not transfer to PlaceIntel’s dataset."),
("[6] P. Lewis et al., “Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks,” in Advances in Neural Information Processing Systems, vol. 33, 2020, pp. 9459–9474.","This paper combines a pretrained generator with retrieved non-parametric memory and evaluates the approach on knowledge-intensive tasks. It motivates supplying notice evidence to an answer model. Retrieval does not guarantee correctness, and PlaceIntel’s integration is unverified."),
("[7] Y. A. Malkov and D. A. Yashunin, “Efficient and Robust Approximate Nearest Neighbor Search Using Hierarchical Navigable Small World Graphs,” IEEE Trans. Pattern Anal. Mach. Intell., vol. 42, no. 4, pp. 824–836, Apr. 2020, doi: 10.1109/TPAMI.2018.2889473.","The article describes HNSW for approximate nearest-neighbor search. It provides background on vector indexing. No HNSW index declaration was found in the inspected PlaceIntel migration or initialization files, so this report does not claim HNSW use."),
("[8] pgvector contributors, “pgvector: Open-source vector similarity search for Postgres,” GitHub repository. [Online]. Available: https://github.com/pgvector/pgvector. [Accessed: Oct. 22, 2026].","The project documentation describes PostgreSQL vector types, distance operators and optional indexes. It is relevant to the nullable PlacementChunk embedding and cosine-distance query in the separate chatbot code. Relational placement records remain authoritative."),
("[9] PostgreSQL Global Development Group, “PostgreSQL 15 Documentation.” [Online]. Available: https://www.postgresql.org/docs/15/. [Accessed: Oct. 22, 2026].","The manual documents PostgreSQL 15, the database version used by the Compose image. It is an authoritative reference for the relational database. Configuration alone does not establish that a database is running."),
("[10] Prisma Data, Inc., “Prisma ORM v7 Documentation.” [Online]. Available: https://www.prisma.io/docs/orm/v7. [Accessed: Oct. 22, 2026].","The documentation explains Prisma schema models and migration workflows. It supports the description of the project’s Prisma schema and migration files. No migration was applied for this report."),
("[11] S. Ramírez, “FastAPI,” FastAPI Documentation. [Online]. Available: https://fastapi.tiangolo.com/. [Accessed: Oct. 22, 2026].","The official site identifies Sebastián Ramírez as the FastAPI author. The documentation supports the framework description in the technology chapter. It does not establish successful RAG integration."),
("[12] D. Rau, H. Déjean, N. Chirkova, T. Formal, S. Wang, S. Clinchant, and V. Nikoulina, “BERGEN: A Benchmarking Library for Retrieval-Augmented Generation,” in Findings of the Association for Computational Linguistics: EMNLP 2024, Miami, FL, USA, Nov. 2024, pp. 7640–7663, doi: 10.18653/v1/2024.findings-emnlp.449.","BERGEN presents a framework and evaluation study for reproducible RAG experiments. Its discussion of consistent configurations and metrics motivates evidence-based evaluation. PlaceIntel has no reported benchmark on its own notices or users."),
("[13] React Team, “Quick Start,” React Documentation. [Online]. Available: https://react.dev/learn. [Accessed: Oct. 22, 2026].","The documentation introduces React components, rendering, data display and event handling. It is an authoritative reference for the frontend framework in the web package manifest, not an evaluation of PlaceIntel usability."),
("[14] N. Reimers and I. Gurevych, “Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks,” in Proc. 2019 Conf. Empirical Methods in Natural Language Processing and 9th Int. Joint Conf. Natural Language Processing, Hong Kong, China, Nov. 2019, pp. 3982–3992, doi: 10.18653/v1/D19-1410.","The paper describes sentence embeddings built with Siamese and triplet structures and cosine similarity. It provides background for semantic representations. PlaceIntel’s separate AI code calls Gemini embeddings, not Sentence-BERT."),
]
for cite,desc in refs:
    p=d.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.LEFT; p.paragraph_format.space_before=Pt(24); p.paragraph_format.space_after=Pt(24); p.paragraph_format.line_spacing=1.5
    r=p.add_run(cite); font(r.font,12)
    para(d,desc,12,after=24,line=1.5)

d.core_properties.title="PlaceIntel Final Project Report"
d.core_properties.subject="CE363 Project-III, B.Tech Computer Engineering, DEPSTAR, CHARUSAT"
d.core_properties.author="PlaceIntel Project Team"
d.core_properties.keywords="PlaceIntel, final project report, placement intelligence"
d.save(DOCX)
print(str(DOCX))
print(f"paragraphs={len(d.paragraphs)} tables={len(d.tables)} sections={len(d.sections)}")


