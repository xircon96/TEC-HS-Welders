/* Unit 302 Engineering principles: question bank.
   45 topics, one per question slot, mapped to the published unit 302 assessment criteria.
   Test specification weighting: LO1 11, LO2 10, LO3 10, LO4 14 (45 questions, 1 hour 10 minutes).
   Each version has a difficulty L: 1 Foundation, 2 Standard, 3 Challenge.
   A version is either fixed text {s, a, d, e} or a generator {g} that returns fresh numbers every time.
   All data a calculation needs (densities, coefficients, g) is given in the question. */
const LOS302 = [
  {n:1, q:11, t:"Interpret engineering information"},
  {n:2, q:10, t:"Differentiate between common engineering materials"},
  {n:3, q:10, t:"Perform engineering calculations"},
  {n:4, q:14, t:"Quality control in engineering"}
];

/* ---------- number helpers for generated questions ---------- */
const RI = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const RC = a => a[Math.floor(rnd() * a.length)];
const SUPS = {"-":"⁻","0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹"};
const sup = n => String(n).split("").map(c => SUPS[c]).join("");
const MINUS = "−";
function sf(x, n = 3) {
  if (!isFinite(x)) return "?"; if (x === 0) return "0";
  const v = Number(x.toPrecision(n)), dec = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v))));
  return v.toLocaleString("en-GB", {minimumFractionDigits:dec, maximumFractionDigits:dec}).replace("-", MINUS);
}
function fx(x, dp) { return (Math.round(x * 10 ** dp) / 10 ** dp).toLocaleString("en-GB", {minimumFractionDigits:dp, maximumFractionDigits:dp}).replace("-", MINUS); }
const unitJoin = u => !u ? "" : (u[0] === "°" && u.length === 1 ? u : " " + u);
/* Numeric question: answer plus likely-mistake distractors, formatted to 3 s.f. (or dp places). */
function nq(stems, ans, wrongs, unit, e, dp) {
  const f = x => (dp == null ? sf(x) : fx(x, dp)) + unitJoin(unit);
  const A = f(ans), D = [];
  wrongs.concat([ans * 10, ans / 10, ans * 2, ans / 2, ans * 1.5, ans * 0.8]).forEach(w => { if (!isFinite(w)) return; const s = f(w); if (s !== A && !D.includes(s)) D.push(s); });
  return {s:[].concat(stems), a:[A], d:D.slice(0, 3), e};
}
const n3 = x => sf(x);
const num = t => Number(String(t).replace(/,/g, "").replace(MINUS, "-"));

const MATS = [["mild steel", 7850], ["aluminium", 2700], ["copper", 8900], ["brass", 8500], ["cast iron", 7200]];
const EXPCO = [["steel", 12], ["aluminium", 23], ["copper", 17], ["brass", 19]];
const G = 9.81;

const BANK302 = [
/* ================= Outcome 1: Interpret engineering information (11) ================= */
{id:"p_info", lo:1, ac:"1.1", topic:"Relevance of engineering information",
 tip:"Engineering information (standards, manuals, data sheets, drawings) makes sure work is correct, safe and repeatable. Always use the right, current source.",
 v:[
  {L:1, s:["Why must engineering work follow the correct drawings, standards and data sheets?", "What is the main reason for using up-to-date engineering information?"],
   a:["So the product is made correctly, safely and consistently to the agreed specification"],
   d:["Because it makes the job slower and more careful","So that inspection is no longer needed","Only to satisfy the sales department","Because older documents are always wrong"],
   e:"Engineering information defines what must be made and how. Using the wrong or out-of-date information leads to scrap, rework and safety risks."},
  {L:2, s:["Which source should you use to find the recommended tightening torque for the bolts on a specific pump coupling?", "The correct torque for a particular manufacturer's coupling bolts is best found in:"],
   a:["The manufacturer's instruction manual or data sheet for that pump"],
   d:["A general engineering textbook","A Gantt chart for the job","The company's quality policy","An Ishikawa diagram"],
   e:"Equipment-specific values come from the manufacturer's manual or data sheet."},
  {L:3, s:["Which statement best explains why BS EN standards are used in engineering?", "What is the main benefit of working to BS EN standards?"],
   a:["They give agreed specifications so parts and processes are consistent, safe and interchangeable between suppliers"],
   d:["They are laws that every company must follow word for word","They replace the need for drawings","They only apply to electrical work","They set the selling price of materials"],
   e:"Standards are agreed specifications. They become mandatory when a contract, drawing or regulation calls them up."},
  {L:2, s:["What could result from using an out-of-date data sheet for a welding consumable?", "A fabricator uses an old data sheet with superseded parameters. The most likely result is:"],
   a:["Incorrect settings, giving welds that may not meet the specification"],
   d:["Faster welding with no effect on quality","Automatic correction by the welding set","A better surface finish","No effect, because data sheets never change"],
   e:"Data sheets are revised. Superseded values can produce defective work."}
 ]},
{id:"p_abbr", lo:1, ac:"1.2", topic:"Abbreviations and symbols on drawings",
 tip:"Learn common drawing abbreviations (PCD, CSK, A/F, CRS, DIA) and symbols: fillet weld triangle, weld-all-round circle, site weld flag, lamp, fuse and resistor symbols.",
 v:[
  {L:1, s:["On an engineering drawing, PCD means:", "The abbreviation PCD on a flange drawing stands for:"],
   a:["Pitch circle diameter"], d:["Part centre distance","Profile cut depth","Parallel centre datum","Pre-cut drilling"],
   e:"PCD is the diameter of the circle on which hole centres lie."},
  {L:1, s:["The abbreviation CSK on a drawing means:", "A hole marked CSK is:"],
   a:["Countersunk"], d:["Counterbored","Case-hardened","Centre-drilled","Cross-keyed"],
   e:"CSK is countersunk (conical recess). Counterbore is CBORE."},
  {L:2, s:["A/F on a drawing of a hexagon nut means:", "What does A/F mean when dimensioning a hexagon?"],
   a:["Across flats"], d:["Across fillets","After finishing","Angle of face","Axial force"],
   e:"A/F is the distance across the flats, which sets the spanner size."},
  {L:2, s:["On a welding drawing, a triangle on the reference line indicates:", "Which weld is shown by a triangle symbol on the reference line?"],
   a:["A fillet weld"], d:["A single-V butt weld","A spot weld","A plug weld","A seal weld"],
   e:"The fillet weld symbol is a right-angled triangle."},
  {L:2, s:["A small circle where the arrow line meets the reference line of a weld symbol means:", "On a weld symbol, a circle at the junction of the arrow and reference line means:"],
   a:["Weld all round"], d:["Spot weld","Site (field) weld","Grind flush","Plug weld"],
   e:"The circle is the supplementary weld-all-round symbol."},
  {L:3, s:["A flag at the junction of the arrow and reference line on a weld symbol means:", "What does a flag on a welding symbol indicate?"],
   a:["The weld is to be made on site (field weld)"], d:["Weld all round","Weld on the other side only","Grind the weld flush","Inspect by radiography"],
   e:"The flag is the site weld symbol."},
  {L:2, s:["On a circuit diagram, a circle with a cross inside it represents:", "Which component is shown on a circuit diagram as a circle with a cross?"],
   a:["A lamp"], d:["A fuse","A cell","A switch","A resistor"],
   e:"A circle with a diagonal cross is the lamp (indicator) symbol."},
  {L:3, s:["Which of these is an abbreviation rather than a graphical symbol?", "Which item on a drawing is an abbreviation?"],
   a:["DIA for diameter"], d:["The triangle used for a fillet weld","The rectangle used for a resistor","The truncated cone used for the projection method","The circle with a cross used for a lamp"],
   e:"Abbreviations are shortened words. Symbols are graphical shapes with a defined meaning."}
 ]},
{id:"p_charts", lo:1, ac:"1.3", topic:"Reference charts, tables and standards",
 tip:"Metric coarse tapping drill = major diameter minus pitch (M10 × 1.5 uses 8.5 mm). Spindle speed N = 1000V ÷ (πD). UK flex: brown live, blue neutral, green/yellow earth.",
 v:[
  {L:2, s:["Using a standard tapping drill chart, the tapping drill for an M10 x 1.5 coarse thread is:", "Which tapping drill is used for an M10 coarse thread (1.5 mm pitch)?"],
   a:["8.5 mm"], d:["10 mm","9.5 mm","7.5 mm","10.5 mm"], e:"Major diameter minus pitch: 10 − 1.5 = 8.5 mm."},
  {L:2, s:["The tapping drill for an M8 x 1.25 coarse thread is:", "Which drill size is used before tapping an M8 coarse thread (1.25 mm pitch)?"],
   a:["6.8 mm"], d:["8.0 mm","6.0 mm","7.5 mm","5.5 mm"], e:"8 − 1.25 = 6.75, so the standard chart gives 6.8 mm."},
  {L:1, s:["A quick way to estimate a metric coarse tapping drill size is:", "The tapping drill for a metric thread is approximately:"],
   a:["Thread major diameter minus the pitch"], d:["Major diameter plus the pitch","Major diameter divided by the pitch","Half the major diameter","Major diameter multiplied by the pitch"],
   e:"Tapping size is close to the minor diameter, which is about the major diameter minus the pitch."},
  {L:3, g:() => { const V = RC([20, 25, 30, 35]), D = RC([6, 8, 10, 12, 16, 20]); const N = 1000 * V / (Math.PI * D);
    return nq([`A table gives a cutting speed of ${V} m/min for drilling mild steel with HSS. Using N = 1000V ÷ (πD), the spindle speed for a ${D} mm drill is closest to:`],
      N, [1000 * V / D, V / (Math.PI * D), 1000 * V * Math.PI / D], "rev/min", `N = 1000 × ${V} ÷ (π × ${D}) = ${n3(N)} rev/min.`); }},
  {L:1, s:["In a UK three-core flexible cable, the live conductor is:", "What colour is the live conductor in a UK flexible cable?"],
   a:["Brown"], d:["Blue","Green and yellow","Black","Grey"], e:"Brown is live, blue is neutral and green/yellow is earth."},
  {L:3, s:["Fuse rating guidance says a plug for an appliance rated up to about 700 W should have:", "Which plug fuse is recommended for an appliance rated at about 500 W?"],
   a:["A 3 A fuse"], d:["A 13 A fuse","A 30 A fuse","No fuse","A 1 A fuse"], e:"Guidance from Electrical Safety First: up to about 700 W use 3 A, above that 13 A."}
 ]},
{id:"p_cad", lo:1, ac:"1.4", topic:"CAD systems",
 tip:"CAD gives fast, accurate editing and reuse: layers separate information, libraries store standard parts, and models can feed CAM for CNC.",
 v:[
  {L:1, s:["A main advantage of producing drawings with CAD rather than by hand is:", "Why do most companies produce drawings using CAD?"],
   a:["Drawings can be edited, copied and reissued quickly and accurately"], d:["CAD drawings never need checking","CAD removes the need for dimensions","CAD drawings cannot be printed","CAD only works for electrical drawings"],
   e:"CAD speeds up changes and reuse, but drawings still need checking and approval."},
  {L:2, s:["In CAD, layers are used to:", "What is the purpose of layers in a CAD drawing?"],
   a:["Separate types of information, such as dimensions, hidden detail and centre lines, so they can be shown or hidden"],
   d:["Make the drawing print in 3D","Store the drawing on several computers","Increase the drawing scale","Lock the drawing so it cannot be edited"],
   e:"Layers organise information and control colour, line type and visibility."},
  {L:2, s:["Standard parts such as bolts and weld symbols stored for reuse in CAD are kept in:", "Where are reusable standard parts kept in a CAD system?"],
   a:["A library of blocks or symbols"], d:["A Gantt chart","The title block","A tally chart","The printer settings"],
   e:"Libraries save time and keep standard items consistent."},
  {L:3, s:["How can a CAD model be used beyond producing the drawing?", "Which is a further use of CAD geometry in manufacturing?"],
   a:["Its geometry can be passed to CAM software to generate CNC tool paths"], d:["It replaces inspection of finished parts","It sets the tolerances automatically","It removes the need for a drawing number","It decides the selling price"],
   e:"CAD/CAM links design to manufacture and reduces programming errors."}
 ]},
{id:"p_data", lo:1, ac:"1.5", topic:"Databases and spreadsheets",
 tip:"Spreadsheets hold data in cells (rows and columns) with formulas and charts. Databases hold records made of fields and are searched, sorted and filtered.",
 v:[
  {L:1, s:["In a spreadsheet, information is held in:", "A spreadsheet stores data in:"],
   a:["Cells arranged in rows and columns"], d:["Layers","Blocks","Tool paths","Title blocks"], e:"Each cell has a reference such as B4."},
  {L:2, s:["Which is the best tool for storing thousands of stock items and searching them by part number, supplier or location?", "To search a large stock list by several different fields you would use:"],
   a:["A database"], d:["A Gantt chart","A CAD layer","A histogram","A tally chart"], e:"Databases are designed to store, query, sort and filter large sets of records."},
  {L:2, s:["In a database, one complete entry, such as one stock item, is called a:", "A single stock item stored in a database is a:"],
   a:["Record"], d:["Field","Cell","Layer","Formula"], e:"A record is made of fields, such as part number, description and quantity."},
  {L:3, g:() => { const b = RC([8, 12, 15, 24, 36, 45]), c = RC([2.5, 3.5, 4.5, 6.25, 7.5]); const v = b * c;
    return nq([`A spreadsheet cell contains =B2*C2. If B2 is ${b} and C2 is ${c}, the cell displays:`], v, [b + c, b / c, b * c * 10], "", `=B2*C2 multiplies the two cells: ${b} × ${c} = ${v}.`, Number.isInteger(v) ? 0 : 2); }}
 ]},
{id:"p_doc", lo:1, ac:"1.6", topic:"Document control",
 tip:"Use only the current, approved issue. Changes need approval and a new issue number. Old copies are withdrawn and lost documents reported to the document controller.",
 v:[
  {L:1, s:["The issue (revision) number on a drawing shows:", "Why does a drawing carry an issue number?"],
   a:["Which version it is, so only the latest approved issue is used"], d:["How many copies were printed","The number of parts to make","The drawing scale","The draughtsperson's employee number"],
   e:"Issue numbers or letters change each time an approved revision is made."},
  {L:2, s:["You find an old issue of a drawing in the workshop while the current issue is a later letter. What should happen?", "Two issues of the same drawing are found at a machine. What is correct?"],
   a:["Withdraw the old copy and work only from the current approved issue"], d:["Use whichever copy is cleaner","Use the old copy if the job has already started","Choose the easier dimensions from either","Keep both copies at the machine"],
   e:"Superseded documents must be removed so they cannot be used by mistake."},
  {L:2, s:["Before a drawing change can be issued, it must normally be:", "A change to an engineering drawing must be:"],
   a:["Approved and authorised by a responsible person, with the issue number updated"], d:["Agreed verbally with the operator only","Written on the drawing in pencil","Emailed to anyone who might need it","Kept secret until the job is finished"],
   e:"Document control requires approval, authorisation and a recorded change."},
  {L:3, s:["A controlled document is lost. The correct procedure is to:", "What should you do if a controlled copy of a procedure is lost or damaged?"],
   a:["Report it to the document controller so a replacement controlled copy is issued and the loss recorded"], d:["Photocopy a colleague's copy without telling anyone","Redraw it from memory","Carry on without it","Download any version from the internet"],
   e:"Only controlled copies may be used, and their distribution is recorded."},
  {L:3, s:["The main purpose of a controlled distribution list is to:", "Why does document control keep a list of who holds each copy?"],
   a:["Know who holds each copy, so every holder is updated when the document changes"], d:["Limit printing costs","Decide who gets overtime","Record who drew the document","Show the customer's address"],
   e:"When a revision is issued, every listed holder receives it and old copies are withdrawn."}
 ]},
{id:"p_proj", lo:1, ac:"1.7", topic:"Projection, line types and dimensioning",
 tip:"First angle: plan below the front view. Third angle: plan above. Isometric horizontals at 30 degrees; oblique front face true shape with receding lines at 45 degrees. Baseline dimensioning avoids build-up of tolerances.",
 v:[
  {L:1, s:["In first angle orthographic projection, the plan view is placed:", "Where is the plan view drawn in first angle projection?"],
   a:["Below the front view"], d:["Above the front view","To the left of the front view","On a separate sheet only","It is never drawn"], e:"First angle: plan below, end view from the left drawn on the right."},
  {L:1, s:["In third angle orthographic projection, the plan view is placed:", "Where is the plan view drawn in third angle projection?"],
   a:["Above the front view"], d:["Below the front view","To the right of the front view","On a separate sheet only","It is never drawn"], e:"Third angle: plan above, each view placed on the side it is viewed from."},
  {L:2, s:["In an isometric drawing, horizontal edges are drawn at:", "Which angle is used for the horizontal edges in isometric projection?"],
   a:["30° to the horizontal"], d:["45° to the horizontal","60° to the horizontal","90° to the horizontal","15° to the horizontal"], e:"Isometric axes are 120° apart, so horizontal edges run at 30°."},
  {L:2, s:["Oblique projection is recognised by:", "Which describes an oblique drawing?"],
   a:["A front face drawn true shape with receding lines at 45°"], d:["All three axes at 120°","A plan view drawn below the front view","Hidden detail only","Two views drawn side by side"], e:"Oblique keeps the front face true shape."},
  {L:2, s:["Hidden detail on an engineering drawing is shown with:", "Which line type shows hidden edges?"],
   a:["Thin dashed lines"], d:["Thick continuous lines","Thin chain lines","Thick chain lines","Wavy freehand lines"], e:"Thin dashed lines show hidden detail. Thin chain lines are centre lines."},
  {L:2, s:["On an engineering drawing, a thin chain line (long dash and dot) is used for:", "Centre lines are drawn as:"],
   a:["Centre lines"], d:["Visible outlines","Hidden detail","Dimension lines","Break lines"], e:"Thin chain lines mark centre lines and lines of symmetry."},
  {L:3, s:["Dimensioning every feature from one common datum edge is called:", "What is it called when all dimensions start from the same datum?"],
   a:["Baseline (datum) dimensioning"], d:["Chain (continuous) dimensioning","Isometric dimensioning","Oblique dimensioning","Exploded dimensioning"], e:"Baseline dimensioning measures every feature from one datum."},
  {L:3, s:["Why is baseline dimensioning often preferred to continuous (chain) dimensioning?", "The main advantage of dimensioning from a datum rather than in a chain is that:"],
   a:["Tolerances do not build up, because each feature is measured from the same datum"], d:["It uses fewer lines","It looks neater on isometric drawings","It removes the need for tolerances","It is only used for circuit diagrams"],
   e:"In a chain, each tolerance adds to the next. From a datum, errors do not accumulate."}
 ]},
{id:"p_graphs", lo:1, ac:"1.8", topic:"Using charts, tables and graphs",
 tip:"Gantt = tasks against time. Ishikawa (fishbone) = causes of a problem. Histogram = frequency distribution. Scatter diagram = relationship between two variables. Tally chart = counting. Flow chart = sequence of steps and decisions.",
 v:[
  {L:1, s:["A Gantt chart is used to show:", "Which chart plans tasks against time?"],
   a:["Tasks plotted against time, showing when each starts and finishes"], d:["The causes of a quality problem","How often each value occurs","The relationship between two variables","The decisions in a process"],
   e:"Gantt charts are used for planning and progress tracking."},
  {L:1, s:["An Ishikawa (fishbone) diagram is used to:", "What is a cause and effect (fishbone) diagram for?"],
   a:["Identify the possible causes of a problem"], d:["Plan tasks against time","Record dimensions of a part","Show a welding procedure","Calculate material costs"],
   e:"Causes are grouped on the 'bones', for example methods, machines, materials and people."},
  {L:2, s:["A histogram shows:", "Which describes a histogram?"],
   a:["How frequently values fall within each range (a frequency distribution)"], d:["Tasks against time","A sequence of decisions","Causes of a defect","Two variables plotted as points"],
   e:"Histograms show the spread of measurements, such as diameters from a batch."},
  {L:3, s:["Which chart is most suitable for checking whether hardness depends on tempering temperature?", "To see if two measured quantities are related you would use:"],
   a:["A scatter diagram"], d:["A Gantt chart","A tally chart","A flow chart","A fishbone diagram"], e:"Scatter diagrams plot one variable against another to show any relationship."},
  {L:2, s:["A tally chart is used to:", "Counting defects by type as they are found is done with:"],
   a:["Count how often something happens, for example defects by type"], d:["Plan a project","Show cause and effect","Draw a weld symbol","Control documents"], e:"Tally marks are grouped in fives for quick counting."},
  {L:2, s:["A flow chart shows:", "Which describes a flow chart?"],
   a:["The sequence of steps and decisions in a process"], d:["Frequency of measurements","Tasks against time only","Causes of a problem","The density of materials"], e:"Flow charts use standard shapes for steps, decisions and start or end."}
 ]},
{id:"p_extract", lo:1, ac:"1.9", topic:"Extracting information from drawings",
 tip:"The title block gives drawing number, title, scale, material, projection and issue. Never scale a drawing: use stated dimensions only. Capital letter tolerance codes apply to holes.",
 v:[
  {L:1, s:["Where on a drawing would you normally find the drawing number, scale, material and issue?", "The drawing number and scale are found in the:"],
   a:["Title block"], d:["Parts list only","Reverse of the sheet","Revision cloud","Dimension lines"], e:"The title block holds the key identifying information."},
  {L:2, s:["A drawing scale of 1:2 means:", "What does a scale of 1:2 on a drawing mean?"],
   a:["The drawing is half the size of the real part"], d:["The drawing is twice the size of the part","Every dimension shown must be doubled","The part is made in two halves","Two views are shown"],
   e:"1:2 is a reduction scale. The dimensions written on the drawing are still true sizes."},
  {L:2, s:["Why should you never measure ('scale') a drawing to find a missing dimension?", "A dimension is missing from a print. Why must you not measure it off the paper?"],
   a:["Prints can distort and may not be to scale, so only stated dimensions should be used"], d:["It wears out the rule","It is quicker to guess","Drawings are always drawn full size","The title block forbids rulers"],
   e:"Ask for the missing dimension rather than measuring the print."},
  {L:3, s:["A hole is dimensioned Ø25 H7. This tells you it is:", "What does Ø25 H7 specify?"],
   a:["A hole of 25 mm nominal diameter with an H7 tolerance grade"], d:["A shaft of 25 mm with a 7 mm tolerance","A radius of 25 mm, hardness 7","25 holes of 7 mm diameter","A 25 mm thread with a 7 mm pitch"],
   e:"Capital letters are used for holes and lower case for shafts in the ISO limits and fits system."}
 ]},
{id:"p_matlist", lo:1, ac:"1.10", topic:"Producing material lists from drawings",
 tip:"A parts list gives item number, description, quantity ('off') and material. Total the lengths needed and add a cutting allowance for each cut.",
 v:[
  {L:1, s:["A parts list (bill of materials) on an assembly drawing gives:", "What information does a bill of materials provide?"],
   a:["Item numbers, descriptions, quantities and materials for each part"], d:["The welding parameters for each joint","The selling price of the assembly","The inspection results","The machine maintenance schedule"],
   e:"The parts list is used to order and cut material."},
  {L:1, s:["A drawing note says '4 off' for a bracket. This means:", "On a parts list, '4 off' means:"],
   a:["Four identical brackets are required"], d:["The bracket is 4 mm thick","Four brackets are to be removed","Four welds per bracket","Cut 4 mm off each edge"], e:"'Off' is the quantity required."},
  {L:2, g:() => { const n1 = RI(2, 8), L1 = RC([350, 450, 600, 750, 900, 1200]), n2 = RI(2, 6), L2 = RC([200, 250, 300, 400, 500]); const T = (n1 * L1 + n2 * L2) / 1000;
    return nq([`A frame needs ${n1} lengths of ${L1} mm angle and ${n2} lengths of ${L2} mm angle. Ignoring cutting allowance, the total length of angle needed is:`], T,
      [n1 * L1 / 1000, (n1 + n2) * L1 / 1000, (n1 + n2) * (L1 + L2) / 1000], "m", `(${n1} × ${L1}) + (${n2} × ${L2}) = ${n1 * L1 + n2 * L2} mm = ${fx(T, 2)} m.`, 2); }},
  {L:3, g:() => { const n = RI(4, 12), L = RC([380, 420, 560, 640, 780]), k = RC([2, 3, 4]); const T = n * (L + k);
    return nq([`${n} pieces, each ${L} mm long, are cut from bar. Allowing ${k} mm per saw cut, the total length of bar needed is:`], T,
      [n * L, n * L + k, n * (L - k)], "mm", `Each piece uses ${L} + ${k} = ${L + k} mm, so ${n} × ${L + k} = ${T} mm.`, 0); }}
 ]},
{id:"p_qualreq", lo:1, ac:"1.11", topic:"Quality requirements from drawings",
 tip:"Quality requirements on a drawing: tolerances, surface finish (Ra in micrometres), geometric tolerances, notes and referenced standards such as BS EN ISO 5817 weld quality levels.",
 v:[
  {L:1, s:["Which drawing information tells you the quality standard a part must meet?", "Quality requirements on a drawing are given by:"],
   a:["Tolerances, surface finish, notes and referenced standards"], d:["The drawing number only","The draughtsperson's initials","The paper size","The projection symbol only"], e:"These define what is acceptable at inspection."},
  {L:2, s:["A surface texture symbol showing Ra 1.6 refers to:", "What does Ra 1.6 on a drawing specify?"],
   a:["The required surface roughness, in micrometres"], d:["The material hardness","The number of machining passes","The tolerance in millimetres","The weld leg length"], e:"Ra is average roughness, measured in micrometres."},
  {L:2, s:["Which feature on a drawing defines the acceptable variation in a dimension?", "The permitted variation from a nominal size is called the:"],
   a:["Tolerance"], d:["Scale","Title block","Projection symbol","Issue number"], e:"Tolerance is the difference between the upper and lower limits of size."},
  {L:3, s:["A drawing note states 'Welds to BS EN ISO 5817 quality level B'. This tells the inspector:", "Why would a drawing reference BS EN ISO 5817 with a quality level?"],
   a:["The weld quality level that imperfections will be judged against"], d:["Which welding process to use","The filler wire diameter","The preheat temperature","How many welders are needed"],
   e:"ISO 5817 sets limits for weld imperfections at levels B, C and D, with B the most demanding."}
 ]},

/* ================= Outcome 2: Engineering materials (10) ================= */
{id:"p_supply", lo:2, ac:"2.1", topic:"Range and supply of materials",
 tip:"Ferrous materials contain iron (steels, cast iron). Non-ferrous: aluminium, copper, brass (copper + zinc), bronze (copper + tin), nickel, lead, titanium. Reinforcing fibres: glass, carbon, aramid.",
 v:[
  {L:1, s:["Which of these materials is ferrous?", "Which material contains iron as its main element?"],
   a:["Cast iron","Stainless steel","Low carbon steel"], d:["Brass","Aluminium","Titanium","Lead"], e:"Ferrous materials are based on iron."},
  {L:1, s:["Brass is an alloy of:", "Which metals make up brass?"],
   a:["Copper and zinc"], d:["Copper and tin","Iron and carbon","Aluminium and copper","Lead and tin"], e:"Brass is copper and zinc. Bronze is copper and tin."},
  {L:2, s:["Bronze is an alloy of:", "Which metals make up bronze?"],
   a:["Copper and tin"], d:["Copper and zinc","Iron and nickel","Aluminium and magnesium","Lead and antimony"], e:"Bronze is copper and tin."},
  {L:2, s:["Steel is commonly supplied in forms such as:", "Which list gives typical forms of supply for steel?"],
   a:["Plate, sheet, bar, tube and structural sections such as angle, channel and I-beam"], d:["Only as liquid metal","Only as castings","Only as powder","Only as wire"], e:"Choosing the right stock form reduces machining and waste."},
  {L:3, s:["Which reinforcing fibre gives the highest stiffness for its weight, as used in racing cars and aircraft?", "A lightweight composite needing very high stiffness would use:"],
   a:["Carbon fibre"], d:["Glass fibre","Cotton fibre","Steel wire","Hardwood strips"], e:"Carbon fibre has a very high stiffness-to-weight ratio. Glass fibre is cheaper but less stiff."},
  {L:3, s:["Aramid fibre (such as Kevlar) is mainly valued for:", "Why is aramid fibre used in protective equipment?"],
   a:["High toughness and resistance to impact and cutting"], d:["Electrical conductivity","Low cost compared with glass fibre","High temperature casting","Easy welding"], e:"Aramid absorbs energy well, so it is used for impact and cut resistance."}
 ]},
{id:"p_props", lo:2, ac:"2.2", topic:"Metallic and non-metallic characteristics",
 tip:"Metals conduct heat and electricity; most plastics insulate. Thermoplastics re-soften when heated, thermosets do not. Ceramics are hard and heat resistant but brittle. Learn hardness, toughness and ductility.",
 v:[
  {L:1, s:["Compared with plastics, metals are generally:", "Which is a typical property of metals compared with plastics?"],
   a:["Good conductors of heat and electricity"], d:["Poor conductors of electricity","Lighter than all plastics","Impossible to weld","Always non-magnetic"], e:"Metals conduct; most plastics insulate."},
  {L:2, s:["A thermoplastic differs from a thermosetting plastic because a thermoplastic:", "What is special about a thermoplastic?"],
   a:["Can be softened by reheating and reshaped"], d:["Sets permanently on first heating","Is always reinforced with glass fibre","Conducts electricity","Cannot be moulded"], e:"Thermoplastics (for example nylon, PVC) re-soften. Thermosets (epoxy, phenolic) do not."},
  {L:2, s:["Which of these is a thermosetting plastic?", "Which plastic sets permanently and cannot be re-softened by heat?"],
   a:["Epoxy resin"], d:["Nylon","PVC","Polyethylene","Acrylic"], e:"Epoxy is a thermoset. The others are thermoplastics."},
  {L:3, s:["Why are ceramics used for furnace linings and cutting tool inserts?", "Which property makes ceramics suitable for cutting tool tips?"],
   a:["They keep their hardness and strength at high temperatures and resist wear"], d:["They are tough and resist impact well","They are good electrical conductors","They are easy to weld","They are very ductile"], e:"Ceramics are hard and heat resistant but brittle."},
  {L:1, s:["Which property describes a material's resistance to scratching and indentation?", "Resistance to indentation is called:"],
   a:["Hardness"], d:["Ductility","Malleability","Toughness","Elasticity"], e:"Hardness is measured by Brinell, Vickers or Rockwell tests."},
  {L:2, s:["Toughness is the ability of a material to:", "A tough material is one that can:"],
   a:["Absorb energy and resist fracture under impact"], d:["Resist scratching","Be drawn into wire","Return to shape after loading","Conduct heat"], e:"Toughness is measured by Charpy or Izod impact tests."},
  {L:2, s:["Ductility is the ability of a material to:", "Which describes ductility?"],
   a:["Be stretched or drawn out without breaking"], d:["Resist impact","Resist scratching","Insulate electricity","Resist corrosion"], e:"Ductile metals such as copper can be drawn into wire."}
 ]},
{id:"p_ident", lo:2, ac:"2.2", topic:"Identifying materials",
 tip:"Identify materials by colour, texture, density, magnetism and spark test. Mild steel is magnetic; aluminium, copper and austenitic stainless are not. High carbon steel gives bright, bursting sparks.",
 v:[
  {L:1, s:["Which simple test separates mild steel from aluminium?", "How can you quickly tell mild steel from aluminium?"],
   a:["A magnet attracts mild steel but not aluminium"], d:["Aluminium is attracted by a magnet","Both are magnetic","Aluminium is heavier","Mild steel is non-magnetic"], e:"Ferritic steels are magnetic. Aluminium is not."},
  {L:2, s:["Austenitic stainless steel (such as grade 304) can be told apart from mild steel because it is:", "Which property usually distinguishes 304 stainless steel from mild steel?"],
   a:["Generally non-magnetic"], d:["Strongly magnetic","Lighter than aluminium","Red-brown in colour","Soft enough to cut with a knife"], e:"Austenitic stainless is non-magnetic as delivered, though cold work can make it slightly magnetic."},
  {L:2, s:["In a spark test, high carbon steel gives:", "Which spark pattern indicates high carbon steel?"],
   a:["Many bright, bursting (forked) sparks"], d:["No sparks at all","Long, dull red sparks with no bursts","Green sparks","A short, steady flame"], e:"More carbon gives more bursts. Low carbon steel gives long streaks with few bursts."},
  {L:3, s:["Which of these materials has the highest density?", "Which metal would feel heaviest for the same size block?"],
   a:["Lead"], d:["Aluminium","Steel","Titanium","Brass"], e:"Lead is about 11,300 kg/m³, much denser than steel (about 7,850 kg/m³)."},
  {L:1, s:["Copper can be recognised by its:", "Which feature helps identify copper?"],
   a:["Reddish-brown colour"], d:["Silver-white colour","Grey, granular fracture","Strong magnetism","Very low density"], e:"Copper's colour is distinctive."}
 ]},
{id:"p_carbon", lo:2, ac:"2.3", topic:"Carbon and alloying elements in steel",
 tip:"More carbon: harder and stronger, less ductile, harder to weld. Stainless steel has at least 10.5% chromium. Nickel improves toughness. Low carbon steel cannot be hardened by quenching.",
 v:[
  {L:1, s:["Increasing the carbon content of plain carbon steel generally:", "What happens as carbon content in steel increases?"],
   a:["Increases hardness and strength but reduces ductility and weldability"], d:["Makes it softer and easier to weld","Makes it non-magnetic","Has no effect on properties","Makes it stainless"], e:"Carbon strengthens steel at the cost of ductility and weldability."},
  {L:2, s:["Stainless steel resists corrosion mainly because it contains at least 10.5% of:", "Which element gives stainless steel its corrosion resistance?"],
   a:["Chromium"], d:["Carbon","Manganese","Copper","Lead"], e:"Chromium forms a thin, self-healing oxide (passive) layer. EN 10088 defines stainless steel as at least 10.5% chromium."},
  {L:2, s:["Which steel would be chosen for a cold chisel that must be hardened?", "A tool that must be hardened and tempered should be made from:"],
   a:["High carbon steel"], d:["Low carbon (mild) steel","Pure iron","Aluminium alloy","Copper"], e:"High carbon steel can be hardened by quenching and then tempered."},
  {L:3, s:["Why is high carbon steel more difficult to weld than low carbon steel?", "Which problem occurs when welding high carbon steel?"],
   a:["The heat affected zone hardens and can crack unless preheat and controlled cooling are used"], d:["It will not melt","It is non-magnetic","It contains no iron","It needs no filler metal"], e:"Rapid cooling forms hard, brittle structures in the HAZ."},
  {L:3, s:["Nickel is added to steel mainly to:", "What does nickel do in alloy and stainless steels?"],
   a:["Improve toughness and, in stainless steels, give an austenitic structure"], d:["Make the steel magnetic","Reduce its melting point to below 500°C","Increase carbon content","Make it brittle"], e:"Nickel improves toughness, especially at low temperatures."},
  {L:3, s:["Cast iron contains more than about 2% carbon. A key result is that it is:", "Compared with steel, cast iron is:"],
   a:["Good for casting and machining, but brittle"], d:["More ductile than mild steel","Easier to weld than mild steel","Non-magnetic","Lighter than aluminium"], e:"High carbon gives good fluidity for casting but low ductility."}
 ]},
{id:"p_heat", lo:2, ac:"2.4", topic:"Heat treatment of steels",
 tip:"Annealing: heat, soak, cool very slowly (softest). Normalising: cool in still air (finer grain). Hardening: heat just above the critical range and quench. Tempering: reheat to reduce brittleness. The iron-carbon diagram gives the temperatures.",
 v:[
  {L:1, s:["Which heat treatment makes steel as soft and ductile as possible?", "To make steel easy to bend and machine you would:"],
   a:["Anneal it"], d:["Harden it","Temper it","Quench it","Case harden it"], e:"Annealing gives maximum softness and ductility."},
  {L:2, s:["Annealing steel involves heating to the correct temperature, soaking, then:", "In annealing, after heating and soaking, the steel is:"],
   a:["Cooled very slowly, usually in the furnace"], d:["Quenched in water","Cooled in still air","Quenched in oil","Reheated to a low temperature"], e:"Slow furnace cooling produces the softest structure."},
  {L:2, s:["Normalising differs from annealing because the steel is:", "What is the main difference between normalising and annealing?"],
   a:["Cooled in still air, giving a finer grain and slightly higher strength"], d:["Quenched in water","Not heated at all","Heated only to 100°C","Cooled in the furnace for a week"], e:"Faster air cooling refines the grain."},
  {L:2, s:["To harden medium or high carbon steel, it is heated to its hardening temperature (just above the critical range) and then:", "Hardening steel requires heating then:"],
   a:["Quenched rapidly in water or oil"], d:["Cooled slowly in the furnace","Cooled in still air","Left to soak for a day","Hammered while hot"], e:"Rapid quenching traps carbon to form hard martensite."},
  {L:3, s:["Why is hardened steel usually tempered?", "The purpose of tempering is to:"],
   a:["Reduce brittleness and increase toughness, at the cost of some hardness"], d:["Make it as soft as possible","Increase hardness further","Remove all carbon","Make it stainless"], e:"Tempering reheats hardened steel to a lower temperature to relieve stress."},
  {L:3, s:["Why can low carbon (mild) steel not be hardened significantly by heating and quenching?", "Mild steel does not harden much when quenched because:"],
   a:["It has too little carbon to form a hard martensitic structure"], d:["It is non-magnetic","It melts first","It contains too much chromium","Water cannot cool it quickly enough"], e:"Low carbon steels are surface hardened by case hardening instead."},
  {L:3, s:["The iron-carbon equilibrium diagram is used to:", "Why would you refer to the iron-carbon diagram?"],
   a:["Find the correct heat treatment temperatures for a steel of known carbon content"], d:["Choose a welding symbol","Calculate the density of steel","Plan the job with a Gantt chart","Set the tapping drill size"], e:"It shows the phases present at each temperature and carbon content."}
 ]},
{id:"p_corr", lo:2, ac:"2.5", topic:"Causes of corrosion",
 tip:"Corrosion types: oxidation (rusting), galvanic (dissimilar metals plus electrolyte), pitting (local holes, chlorides), intergranular (grain boundaries, weld decay), leaching (dezincification of brass). Galvanising protects steel sacrificially.",
 v:[
  {L:1, s:["Rust on steel is a form of:", "Rusting of steel is caused by:"],
   a:["Oxidation by oxygen and moisture"], d:["Galvanic protection","Heat treatment","Work hardening","Dezincification"], e:"Iron reacts with oxygen and water to form iron oxide."},
  {L:2, s:["Galvanic corrosion happens when:", "Which conditions cause galvanic corrosion?"],
   a:["Two dissimilar metals are in electrical contact with an electrolyte such as water present"], d:["A single metal is kept dry","A metal is painted","Steel is annealed","Plastic touches steel"], e:"The less noble metal becomes the anode and corrodes."},
  {L:2, s:["Galvanising protects steel by coating it with zinc, which:", "Why does a zinc coating protect steel even when scratched?"],
   a:["Corrodes in preference to the steel (sacrificial protection)"], d:["Makes the steel stainless","Is harder than steel","Stops all electrical contact","Turns into chromium"], e:"Zinc is less noble than steel, so it corrodes first."},
  {L:3, s:["Small, deep holes in stainless steel exposed to sea water are an example of:", "Localised attack forming small cavities is called:"],
   a:["Pitting corrosion"], d:["Intergranular corrosion","Galvanic protection","Leaching","Uniform oxidation"], e:"Chlorides break down the passive layer locally."},
  {L:3, s:["Corrosion along the grain boundaries beside welds in some stainless steels ('weld decay') is:", "Weld decay in stainless steel is a form of:"],
   a:["Intergranular corrosion"], d:["Pitting corrosion","Galvanic corrosion","Leaching","Crevice protection"], e:"Chromium carbides form at grain boundaries, depleting chromium there."},
  {L:3, s:["Dezincification of brass, leaving weak porous copper, is an example of:", "Selective removal of one element from an alloy is called:"],
   a:["Leaching (selective corrosion)"], d:["Pitting","Oxidation","Galvanising","Annealing"], e:"Zinc is leached out of brass."},
  {L:1, s:["Which is a method of preventing corrosion of steel?", "How can steel be protected from corrosion?"],
   a:["Painting, galvanising or plating to keep out moisture and oxygen"], d:["Storing it outdoors uncovered","Heating it red hot","Leaving it wet after cleaning","Joining it to copper in sea water"], e:"Barrier and sacrificial coatings are the usual methods."}
 ]},
{id:"p_defects", lo:2, ac:"2.6", topic:"Defects in materials and products",
 tip:"Critical defect: could make the product unsafe. Major: likely to cause failure or reduce usability. Minor: little effect on use. Controlling defects protects safety and reduces scrap and cost.",
 v:[
  {L:1, s:["A defect classed as critical is one that:", "Which describes a critical defect?"],
   a:["Could make the product unsafe or cause dangerous failure"], d:["Only affects appearance","Can be ignored","Is found only in plastics","Is always repaired by painting"], e:"Critical defects are the most serious class."},
  {L:2, s:["A small scratch on a hidden surface that does not affect function would normally be classed as:", "How is a cosmetic mark that does not affect use usually classed?"],
   a:["A minor defect"], d:["A critical defect","A major defect","A dangerous occurrence","A reason to scrap the whole batch"], e:"Minor defects have little effect on usability."},
  {L:2, s:["A major defect is one that:", "Which describes a major defect?"],
   a:["Is likely to cause failure or significantly reduce usability, without being unsafe"], d:["Only affects the paint colour","Makes the product dangerous","Has no effect at all","Is always caused by the customer"], e:"Major defects affect function but are not safety-critical."},
  {L:3, s:["Why is it important to control defects in materials and products?", "The main reason for controlling defects is to:"],
   a:["Ensure safety and fitness for purpose, and reduce scrap, rework and warranty costs"], d:["Increase the amount of rework","Make inspection unnecessary","Slow production down","Avoid having to keep records"], e:"Defects cost money and can cause failures in service."},
  {L:3, s:["Porosity in a weld is usually caused by:", "Gas pores in weld metal are most often due to:"],
   a:["Gas trapped in the weld, often from contamination or poor shielding"], d:["Too much tempering","Using a magnet near the joint","Painting before welding is planned","Using a larger drawing scale"], e:"Clean joints and correct gas cover reduce porosity."}
 ]},
{id:"p_select", lo:2, ac:"2.7", topic:"Selecting materials to a specification",
 tip:"Select by required properties, cost, availability, ease of manufacture and testing. Copper for conductors, aluminium alloy for light corrosion-resistant parts, stainless for food equipment, thermosets for hot insulating handles.",
 v:[
  {L:1, s:["Which material is best for electrical wiring?", "Electrical cable cores are usually made of:"],
   a:["Copper"], d:["Cast iron","Glass fibre","Lead","Polyethylene"], e:"Copper has high electrical conductivity and ductility."},
  {L:2, s:["A lightweight, corrosion-resistant fitting of moderate strength for a boat is best made from:", "Which material suits a light, corrosion-resistant marine fitting?"],
   a:["Aluminium alloy"], d:["Cast iron","Lead","High carbon steel","Plain mild steel"], e:"Marine-grade aluminium alloys are light and resist corrosion."},
  {L:2, s:["Which material would you choose for food processing equipment that is washed often?", "Food contact equipment is usually made from:"],
   a:["Austenitic stainless steel"], d:["Mild steel","Cast iron","Brass","Softwood"], e:"Stainless steel is corrosion resistant and hygienic."},
  {L:3, s:["When selecting a material for a component, which set of factors should be considered?", "Material selection should be based on:"],
   a:["Required properties, cost, availability, ease of manufacture and testing requirements"], d:["Colour only","Whatever is in stock, regardless of properties","The lightest material available","The cheapest material in all cases"], e:"The unit guidance lists properties, cost and testing."},
  {L:3, s:["A soldering iron handle must insulate electricity and not soften when hot. The best choice is:", "Which material suits a hot, electrically insulating handle?"],
   a:["A thermosetting plastic such as phenolic resin"], d:["A thermoplastic such as polyethylene","Copper","Aluminium","Mild steel"], e:"Thermosets do not re-soften with heat and are good insulators."}
 ]},
{id:"p_ndt", lo:2, ac:"2.6", topic:"Non-destructive testing",
 tip:"Visual first. Dye penetrant: surface-breaking defects, any non-porous material. Magnetic particle: surface and near-surface, ferromagnetic only. Radiography: internal volumetric defects with a permanent image. Ultrasonic: internal planar defects, needs couplant.",
 v:[
  {L:1, s:["Which is the first and simplest form of non-destructive testing?", "Before any other NDT method, welds should be checked by:"],
   a:["Visual inspection"], d:["Radiography","Ultrasonic testing","Tensile testing","Charpy testing"], e:"Visual inspection is quick, cheap and finds many surface faults."},
  {L:2, s:["Dye penetrant testing can detect:", "Which defects can dye penetrant find?"],
   a:["Defects that break the surface, such as surface cracks"], d:["Internal porosity deep in the weld","The hardness of the material","Subsurface laminations only","The chemical composition"], e:"Penetrant must enter the defect from the surface."},
  {L:2, s:["Magnetic particle inspection can only be used on:", "Which materials can be tested by magnetic particle inspection?"],
   a:["Ferromagnetic materials such as carbon steel"], d:["Aluminium alloys","Austenitic stainless steel","Copper and brass","Plastics and composites"], e:"The part must be magnetisable."},
  {L:3, s:["Which NDT method is best for finding internal porosity and slag in a butt weld and gives a permanent image?", "A permanent record of internal weld defects is produced by:"],
   a:["Radiography"], d:["Dye penetrant","Magnetic particle","Visual inspection","Spark testing"], e:"X-ray or gamma radiography shows volumetric defects on film or a digital image."},
  {L:3, s:["Ultrasonic testing needs a couplant such as gel because:", "Why is couplant applied in ultrasonic testing?"],
   a:["Sound waves do not travel well through air between the probe and the surface"], d:["It cleans the surface","It magnetises the part","It shows cracks in red","It cools the probe"], e:"Couplant removes the air gap so sound enters the part."}
 ]},
{id:"p_dt", lo:2, ac:"2.7", topic:"Destructive testing",
 tip:"Tensile: strength and elongation. Charpy/Izod: impact toughness. Brinell (ball), Vickers (diamond pyramid), Rockwell (depth): hardness. Creep: slow strain at high temperature. Fatigue: repeated loading. Bend: weld ductility.",
 v:[
  {L:1, s:["A tensile test is used to find a material's:", "What does a tensile test measure?"],
   a:["Strength, such as yield and ultimate tensile strength, and elongation"], d:["Hardness only","Impact toughness only","Corrosion resistance","Electrical resistance"], e:"The specimen is pulled until it breaks."},
  {L:2, s:["Charpy and Izod tests measure:", "Which property is found by a Charpy test?"],
   a:["Impact toughness, as the energy absorbed in breaking a notched specimen"], d:["Hardness","Tensile strength","Creep rate","Electrical conductivity"], e:"Results are in joules."},
  {L:2, s:["Which hardness test uses a diamond pyramid indenter?", "The Vickers hardness test uses:"],
   a:["Vickers"], d:["Brinell","Charpy","Izod","Tensile"], e:"Brinell uses a ball; Rockwell measures depth of penetration."},
  {L:3, s:["Creep is:", "Which describes creep?"],
   a:["Slow, permanent deformation under constant load over time, especially at high temperature"], d:["Sudden fracture under impact","Failure under repeated loading","Surface corrosion","Hardening by quenching"], e:"Creep matters for boilers and turbines."},
  {L:3, s:["Fatigue failure is caused by:", "Which loading leads to fatigue failure?"],
   a:["Repeated cyclic loading, often at stresses well below the tensile strength"], d:["A single steady load","High temperature only","Corrosion only","Heat treatment"], e:"Cracks grow a little with each cycle."},
  {L:2, s:["A bend test on a welded specimen is mainly used to check:", "Why are welded specimens bend tested?"],
   a:["The ductility and soundness of the weld, such as lack of fusion"], d:["The hardness of the parent metal","The density of the weld","The colour of the weld","The welding speed"], e:"Defects open up on the stretched face."}
 ]},

/* ================= Outcome 3: Engineering calculations (10) ================= */
{id:"p_acc", lo:3, ac:"3.1 / 3.2", topic:"Accuracy, standard form, powers and roots",
 tip:"Round by looking at the next digit. Significant figures count from the first non-zero digit. Standard form is a × 10ⁿ with a between 1 and 10. Limits of size = nominal ± tolerance.",
 v:[
  {L:1, g:() => { const I = RI(1, 99), d = [RI(0, 9), RI(0, 9), RC([0, 1, 2, 3, 4, 6, 7, 8, 9]), RI(1, 9)];
    const N = I * 10000 + d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3], val = I + "." + d.join("");
    const f2 = k => Math.floor(k / 100) + "." + String(k % 100).padStart(2, "0"), f1 = k => Math.floor(k / 10) + "." + (k % 10), f3 = k => Math.floor(k / 1000) + "." + String(k % 1000).padStart(3, "0");
    const r = Math.round(N / 100), t = Math.floor(N / 100), A = f2(r);
    const D = [t !== r ? f2(t) : f2(r + 1), f1(Math.round(N / 1000)), f3(Math.round(N / 10)), f2(r - 1), f2(r + 2), f2(r - 2), f2(r + 3)].filter((x, i, arr) => Number(x) !== Number(A) && arr.findIndex(y => Number(y) === Number(x)) === i).slice(0, 3);
    return {s:[`Round ${val} to two decimal places.`, `Write ${val} correct to 2 decimal places.`], a:[A], d:D,
      e:`The third decimal digit is ${d[2]}, so the second decimal place ${d[2] >= 5 ? "rounds up" : "stays the same"}: ${A}.`}; }},
  {L:1, g:() => { const N = RI(12, 180), t = RC([2, 5, 10, 20, 25]); const f = h => fx(h / 100, 2);
    return {s:[`A dimension is given as ${N} ± ${fx(t / 100, 2)} mm. The limits of size are:`], a:[`${f(N * 100 - t)} mm and ${f(N * 100 + t)} mm`],
      d:[`${f(N * 100)} mm and ${f(N * 100 + t)} mm`, `${f(N * 100 - t)} mm and ${f(N * 100)} mm`, `${f(N * 100 - 2 * t)} mm and ${f(N * 100 + 2 * t)} mm`],
      e:`Lower limit = ${N} − ${fx(t / 100, 2)}; upper limit = ${N} + ${fx(t / 100, 2)}.`}; }},
  {L:2, g:() => { let ds; do { ds = String(RI(10000, 99999)).split("").map(Number); } while (ds[3] === 5 || (ds[0] === 9 && ds[1] === 9 && ds[2] === 9));
    const k = RC([1, 2, 3]), z = "0".repeat(k), M = Number(ds.join("")), val = "0." + z + ds.join("");
    const fmt = (n, len) => "0." + z + String(n).padStart(len, "0"), A = fmt(Math.round(M / 100), 3);
    const tr = Math.floor(M / 100), alt = tr !== Math.round(M / 100) ? fmt(tr, 3) : fmt(Math.round(M / 100) + 1, 3);
    const D = [alt, fmt(Math.round(M / 1000), 2), fmt(Math.round(M / 10), 4), fmt(Math.round(M / 100) - 1, 3), fmt(Math.round(M / 100) + 2, 3), fmt(Math.round(M / 100) - 2, 3), fmt(Math.round(M / 100) + 3, 3)].filter((x, i, arr) => Number(x) !== Number(A) && arr.findIndex(y => Number(y) === Number(x)) === i).slice(0, 3);
    return {s:[`Write ${val} correct to 3 significant figures.`, `Express ${val} to 3 s.f.`], a:[A], d:D,
      e:`Count from the first non-zero digit (${ds[0]}). The fourth significant figure is ${ds[3]}, so the answer is ${A}.`}; }},
  {L:2, g:() => { let m; do { m = RI(101, 999); } while (m % 10 === 0); const e = RC([-4, -3, 3, 4, 5, 6]);
    const mant = (m / 100).toFixed(2), val = e > 0 ? Number(String(m) + "0".repeat(e - 2)).toLocaleString("en-GB") : "0." + "0".repeat(-e - 1) + m;
    const sfm = x => `${mant} × 10${sup(x)}`;
    return {s:[`Write ${val} in standard form.`, `Express ${val} in standard form.`], a:[sfm(e)], d:[sfm(e + 1), sfm(e - 1), sfm(-e)],
      e:`Move the decimal point so the number is between 1 and 10: ${mant}. It moved ${Math.abs(e)} places ${e > 0 ? "left, so the power is +" + e : "right, so the power is −" + (-e)}.`}; }},
  {L:3, g:() => { const a = RI(12, 48) / 10, b = RC([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15, 17, 19, 20, 23]); const v = a ** 3 * Math.sqrt(b);
    return nq([`Use a calculator to evaluate ${a}${sup(3)} × √${b}, giving your answer to 3 significant figures.`], v, [a ** 2 * Math.sqrt(b), a ** 3 * b, 3 * a * Math.sqrt(b)], "",
      `${a}${sup(3)} = ${n3(a ** 3)} and √${b} = ${n3(Math.sqrt(b))}, so the product is ${n3(v)}.`); }},
  {L:3, g:() => { const a = RI(3, 25), b = RI(3, 25); const v = Math.sqrt(a * a + b * b) / 2;
    return nq([`Evaluate √(${a}${sup(2)} + ${b}${sup(2)}) ÷ 2 to 3 significant figures.`], v, [(a + b) / 2, Math.sqrt(a * a + b * b), (a * a + b * b) / 2], "",
      `${a}${sup(2)} + ${b}${sup(2)} = ${a * a + b * b}; √${a * a + b * b} = ${n3(Math.sqrt(a * a + b * b))}; ÷ 2 = ${n3(v)}.`); }}
 ]},
{id:"p_trans", lo:3, ac:"3.3 / 3.4", topic:"Transposition, substitution and algebra",
 tip:"BODMAS: brackets, orders (powers), division and multiplication, addition and subtraction. To transpose, do the same to both sides. Ohm's law: V = IR, so I = V / R.",
 v:[
  {L:1, g:() => { const V = RC([6, 9, 12, 24, 48, 110, 230]), R = RC([2.2, 4.7, 10, 15, 22, 33, 47, 68, 100, 220]); const I = V / R;
    return nq([`Using Ohm's law V = IR, find the current when V = ${V} V and R = ${R} Ω.`], I, [V * R, R / V, V - R > 0 ? V - R : V + R], "A", `I = V ÷ R = ${V} ÷ ${R} = ${n3(I)} A.`); }},
  {L:1, g:() => { const a = RI(2, 12), b = RI(2, 9), c = RI(2, 6); const v = a + b * c * c;
    return nq([`Using the correct order of operations (BODMAS), evaluate ${a} + ${b} × ${c}${sup(2)}.`], v, [(a + b) * c * c, a + (b * c) ** 2, (a + b * c) ** 2], "", `Powers first: ${c}${sup(2)} = ${c * c}; then multiply: ${b} × ${c * c} = ${b * c * c}; then add ${a}: ${v}.`, 0); }},
  {L:2, g:() => { const T = RC([
      ["v = u + at", "a", "a = (v − u) ÷ t", ["a = (v + u) ÷ t", "a = v − u ÷ t", "a = t(v − u)"]],
      ["P = VI", "I", "I = P ÷ V", ["I = PV", "I = V ÷ P", "I = P − V"]],
      ["Q = mcΔT", "c", "c = Q ÷ (mΔT)", ["c = QmΔT", "c = mΔT ÷ Q", "c = Q − mΔT"]],
      ["y = mx + c", "x", "x = (y − c) ÷ m", ["x = (y + c) ÷ m", "x = y ÷ m − c", "x = m(y − c)"]],
      ["ρ = m ÷ V", "V", "V = m ÷ ρ", ["V = ρm", "V = ρ ÷ m", "V = m − ρ"]],
      ["R = ρL ÷ A", "L", "L = RA ÷ ρ", ["L = Rρ ÷ A", "L = ρA ÷ R", "L = A ÷ (Rρ)"]],
      ["ΔL = αLΔT", "ΔT", "ΔT = ΔL ÷ (αL)", ["ΔT = αLΔL", "ΔT = αL ÷ ΔL", "ΔT = ΔL − αL"]]]);
    return {s:[`Transpose ${T[0]} to make ${T[1]} the subject.`, `Rearrange the formula ${T[0]} to give ${T[1]}.`], a:[T[2]], d:T[3], e:`Do the same operation to both sides to isolate ${T[1]}: ${T[2]}.`}; }},
  {L:3, g:() => { const u = RI(0, 8), a = RI(5, 40) / 10, t = RI(2, 12); const v = u + a * t;
    return nq([`Using v = u + at, find the acceleration a when v = ${fx(v, 1)} m/s, u = ${u} m/s and t = ${t} s.`], a, [(v + u) / t, v / t - u, (v - u) * t], "m/s²", `a = (v − u) ÷ t = (${fx(v, 1)} − ${u}) ÷ ${t} = ${n3(a)} m/s².`); }},
  {L:3, g:() => { const R = RC([5, 8, 10, 12, 20, 25, 40, 50]), I0 = RI(15, 90) / 10, P = num(sf(I0 * I0 * R)), I = Math.sqrt(P / R);
    return nq([`A heater has resistance ${R} Ω and dissipates ${sf(P)} W. Using P = I${sup(2)}R, find the current.`], I, [P / R, Math.sqrt(P * R), P / (R * R)], "A", `I = √(P ÷ R) = √(${sf(P)} ÷ ${R}) = ${n3(I)} A.`); }},
  {L:3, g:() => { const u = RI(0, 5), t = RI(2, 8), a = RI(5, 40) / 10; const s = u * t + 0.5 * a * t * t;
    return nq([`Using s = ut + ½at${sup(2)}, find a when s = ${fx(s, 2)} m, u = ${u} m/s and t = ${t} s.`], a, [(s - u * t) / (t * t), 2 * s / (t * t), 2 * (s + u * t) / (t * t)], "m/s²",
      `a = 2(s − ut) ÷ t${sup(2)} = 2(${fx(s, 2)} − ${u * t}) ÷ ${t * t} = ${n3(a)} m/s².`); }}
 ]},
{id:"p_graph", lo:3, ac:"3.5", topic:"Straight line graphs",
 tip:"y = mx + c: m is the gradient (rise over run), c is where the line cuts the y-axis. Gradient = (y₂ − y₁) ÷ (x₂ − x₁).",
 v:[
  {L:1, s:["The straight line law is written as:", "Which equation describes a straight line graph?"],
   a:["y = mx + c"], d:["y = mx² + c","x = my + c²","y = c ÷ x"], e:"m is the gradient and c is the y-intercept."},
  {L:1, g:() => { let m, c; do { m = RI(-5, 6); c = RI(-9, 9); } while (m === 0 || c === 0 || Math.abs(m) === Math.abs(c));
    const sg = x => (x < 0 ? MINUS + Math.abs(x) : String(x)), eq = `y = ${m === 1 ? "" : m === -1 ? MINUS : sg(m)}x ${c < 0 ? MINUS : "+"} ${Math.abs(c)}`;
    const o = (g, i) => `Gradient ${sg(g)}, intercept ${sg(i)}`;
    return {s:[`For the straight line ${eq}, the gradient and y-intercept are:`], a:[o(m, c)], d:[o(c, m), o(m, -c), o(-m, c)], e:`Compare with y = mx + c: m = ${sg(m)}, c = ${sg(c)}.`}; }},
  {L:2, g:() => { const m = RC([-3, -2, -1.5, -0.5, 0.5, 1.5, 2, 2.5, 3, 4]), x1 = RI(0, 4), x2 = x1 + RC([2, 4, 6]), c = RI(-6, 8); const y1 = m * x1 + c, y2 = m * x2 + c;
    return nq([`A straight line passes through (${x1}, ${sf(y1)}) and (${x2}, ${sf(y2)}). Its gradient is:`], m, [(x2 - x1) / (y2 - y1), -m, y2 - y1], "", `m = (y₂ − y₁) ÷ (x₂ − x₁) = (${sf(y2)} − ${sf(y1)}) ÷ (${x2} − ${x1}) = ${sf(m)}.`); }},
  {L:3, g:() => { let m, c; do { m = RI(-4, 5); c = RI(-8, 9); } while (m === 0 || c === 0); const x1 = RI(1, 3), x2 = x1 + RI(2, 4), y1 = m * x1 + c, y2 = m * x2 + c;
    const eq = (mm, cc) => `y = ${mm === 1 ? "" : mm === -1 ? MINUS : (mm < 0 ? MINUS + Math.abs(mm) : mm)}x${cc === 0 ? "" : (cc < 0 ? " " + MINUS + " " + Math.abs(cc) : " + " + cc)}`;
    const D = [eq(m, y1 + m * x1), eq(m, -c), eq(-m, c), eq(m, c + m)].filter((x, i, a) => x !== eq(m, c) && a.indexOf(x) === i);
    return {s:[`Find the equation of the straight line through (${x1}, ${y1}) and (${x2}, ${y2}).`], a:[eq(m, c)], d:D.slice(0, 3), e:`m = (${y2} − ${y1}) ÷ (${x2} − ${x1}) = ${m}; c = y₁ − mx₁ = ${y1} − (${m} × ${x1}) = ${c}.`}; }},
  {L:3, g:() => { const k = RC([2, 2.5, 4, 5, 8, 12.5]), x = RC([10, 16, 20, 24, 30, 40]); const F = k * x;
    return nq([`A force against extension graph for a spring is a straight line through the origin and the point (${x} mm, ${sf(F)} N). The spring stiffness (gradient) is:`], k, [x / F, F, F * x], "N/mm", `Gradient = ${sf(F)} ÷ ${x} = ${sf(k)} N/mm.`); }}
 ]},
{id:"p_trig", lo:3, ac:"3.6 / 3.7", topic:"Pythagoras and trigonometry",
 tip:"Pythagoras: c² = a² + b² (c is the hypotenuse). SOH CAH TOA: sin = opp ÷ hyp, cos = adj ÷ hyp, tan = opp ÷ adj. Use inverse functions to find angles.",
 v:[
  {L:1, s:["In a right-angled triangle, tan θ equals:", "Which ratio gives tan θ?"],
   a:["Opposite ÷ adjacent"], d:["Opposite ÷ hypotenuse","Adjacent ÷ hypotenuse","Hypotenuse ÷ opposite"], e:"SOH CAH TOA."},
  {L:1, g:() => { const a = RI(5, 40), b = RI(5, 40); const c = Math.sqrt(a * a + b * b);
    return nq([`A right-angled triangle has sides of ${a} mm and ${b} mm either side of the right angle. The hypotenuse is:`, `A bracket has legs of ${a} mm and ${b} mm at 90°. The diagonal brace length is:`],
      c, [a + b, Math.sqrt(Math.abs(b * b - a * a)) || (a + b) / 2, a * a + b * b], "mm", `c = √(${a}${sup(2)} + ${b}${sup(2)}) = √${a * a + b * b} = ${n3(c)} mm.`); }},
  {L:2, g:() => { const H = RI(50, 400), t = RI(15, 75), opp = rnd() < 0.5, r = t * Math.PI / 180; const v = opp ? H * Math.sin(r) : H * Math.cos(r);
    return nq([`A right-angled triangle has a hypotenuse of ${H} mm and an angle θ = ${t}°. Find the side ${opp ? "opposite" : "adjacent to"} θ.`],
      v, [opp ? H * Math.cos(r) : H * Math.sin(r), H * Math.tan(r), opp ? H / Math.sin(r) : H / Math.cos(r)], "mm", `${opp ? "Opposite = H sin θ" : "Adjacent = H cos θ"} = ${H} × ${opp ? "sin" : "cos"} ${t}° = ${n3(v)} mm.`); }},
  {L:2, g:() => { const a = RI(10, 60), c = a + RI(8, 60); const b = Math.sqrt(c * c - a * a);
    return nq([`A right-angled triangle has a hypotenuse of ${c} mm and one other side of ${a} mm. The third side is:`], b, [Math.sqrt(c * c + a * a), c - a, (c * c - a * a) / 2], "mm", `b = √(${c}${sup(2)} − ${a}${sup(2)}) = √${c * c - a * a} = ${n3(b)} mm.`); }},
  {L:3, g:() => { const o = RI(40, 400), a = RI(200, 1500); const t = Math.atan(o / a) * 180 / Math.PI;
    return nq([`A ramp rises ${o} mm over a horizontal distance of ${a} mm. Find the angle of the ramp to the horizontal, to 1 decimal place.`], t, [Math.atan(a / o) * 180 / Math.PI, Math.asin(o / a) * 180 / Math.PI, o / a * 100], "°", `tan θ = ${o} ÷ ${a}, so θ = tan⁻¹(${n3(o / a)}) = ${fx(t, 1)}°.`, 1); }},
  {L:3, g:() => { const D = RI(30, 80), d = D - RI(4, 20), L = RI(40, 150); const t = Math.atan((D - d) / (2 * L)) * 180 / Math.PI;
    return nq([`A taper reduces from ${D} mm to ${d} mm diameter over a length of ${L} mm. Find the half-angle of the taper (the compound slide setting), to 1 decimal place.`], t,
      [Math.atan((D - d) / L) * 180 / Math.PI, Math.atan(L / (D - d)) * 180 / Math.PI, 2 * t], "°", `tan θ = (${D} − ${d}) ÷ (2 × ${L}) = ${n3((D - d) / (2 * L))}, so θ = ${fx(t, 1)}°.`, 1); }}
 ]},
{id:"p_density", lo:3, ac:"3.8", topic:"Density and relative density",
 tip:"Density = mass ÷ volume (kg/m³). Relative density = density of material ÷ density of water (1000 kg/m³). Convert mm to m before calculating volume: 1 mm³ = 10⁻⁹ m³.",
 v:[
  {L:1, s:["Relative density is:", "Which describes relative density?"],
   a:["The density of a material divided by the density of water"], d:["The mass of a material divided by its weight","The density of water divided by the density of the material","The volume of a material divided by its mass","The density of a material at 100°C"],
   e:"Relative density has no units. Steel at 7850 kg/m³ has a relative density of 7.85."},
  {L:1, g:() => { const [nm, rho] = RC(MATS), V = RI(12, 90) / 1000, m = Number(sf(rho * V).replace(/,/g, "")); const ans = m / V;
    return nq([`A block of ${nm} has a mass of ${sf(m)} kg and a volume of ${fx(V, 3)} m³. Its density is:`], ans, [V / m, m * V, ans / 1000], "kg/m³", `ρ = m ÷ V = ${sf(m)} ÷ ${fx(V, 3)} = ${sf(ans)} kg/m³.`); }},
  {L:2, g:() => { const [nm, rho] = RC(MATS.slice(0, 3)), L = RI(4, 24) * 50, W = RI(4, 24) * 25, T = RC([3, 5, 6, 8, 10, 12, 15, 20]); const m = rho * L * W * T * 1e-9;
    return nq([`A ${nm} plate measures ${L} mm × ${W} mm × ${T} mm. Taking the density as ${rho} kg/m³, its mass is:`], m, [m * 1000, m * 1e6, L * W * T * 1e-9 / rho], "kg",
      `V = ${L / 1000} × ${W / 1000} × ${T / 1000} = ${sf(L * W * T * 1e-9)} m³; m = ρV = ${rho} × ${sf(L * W * T * 1e-9)} = ${sf(m)} kg.`); }},
  {L:3, g:() => { const [nm, rho] = RC(MATS.slice(0, 3)), d = RC([20, 25, 30, 40, 50, 60, 75]), L = RI(5, 30) / 10; const A = Math.PI * (d / 1000) ** 2 / 4, m = rho * A * L;
    return nq([`A round ${nm} bar is ${d} mm in diameter and ${fx(L, 1)} m long. Taking the density as ${rho} kg/m³, its mass is:`], m, [m * 4, rho * Math.PI * (d / 1000) * L / 4, m * 1000], "kg",
      `A = πd² ÷ 4 = ${sf(A)} m²; V = A × L = ${sf(A * L)} m³; m = ${rho} × ${sf(A * L)} = ${sf(m)} kg.`); }},
  {L:3, g:() => { const [nm, rho] = RC(MATS), V = RI(50, 400), m = num(sf(rho / 1000 * V)), rd = m / V;
    return nq([`A sample of ${nm} has a mass of ${sf(m)} g and a volume of ${V} cm³. Its relative density is:`], rd, [rho, V / m, rd / 10], "", `ρ = ${sf(m)} ÷ ${V} = ${sf(rd)} g/cm³, and water is 1 g/cm³, so RD = ${sf(rd)} (no units).`); }}
 ]},
{id:"p_moments", lo:3, ac:"3.9", topic:"Moments, torque and couples",
 tip:"Moment = force × perpendicular distance (N m). Principle of Moments: clockwise moments = anticlockwise moments. For a beam, take moments about one support to find the other reaction.",
 v:[
  {L:1, s:["The Principle of Moments states that, for a body in equilibrium:", "For a balanced lever, the Principle of Moments says:"],
   a:["Clockwise moments about any point equal anticlockwise moments about that point"], d:["All forces act in the same direction","The heaviest load is always nearest the pivot","Moments are measured in newtons only","Forces must be equal on both sides"],
   e:"This is used to balance levers and find beam reactions."},
  {L:1, g:() => { const F = RI(4, 60) * 10, d = RI(5, 45) * 20; const M = F * d / 1000;
    return nq([`A force of ${F} N acts at a perpendicular distance of ${d} mm from a pivot. The moment is:`, `A spanner ${d} mm long has ${F} N applied at its end. The torque applied is:`],
      M, [F * d, F / (d / 1000), F * d / 100], "N m", `M = F × d = ${F} × ${d / 1000} = ${sf(M)} N m.`); }},
  {L:2, g:() => { const F1 = RI(10, 80) * 10, d1 = RI(2, 12) * 50, d2 = RI(4, 30) * 50; const F2 = F1 * d1 / d2;
    return nq([`A lever carries a load of ${F1} N at ${d1} mm from the pivot. What effort is needed at ${d2} mm on the other side of the pivot to balance it?`], F2, [F1 * d2 / d1, F1 * d1 * d2 / 1000, F1 + d1 - d2 > 0 ? F1 + d1 - d2 : F1 * 2], "N",
      `Clockwise = anticlockwise: F × ${d2} = ${F1} × ${d1}, so F = ${sf(F2)} N.`); }},
  {L:2, s:["A couple consists of:", "Which describes a couple?"],
   a:["Two equal, opposite, parallel forces not in line, producing turning only"], d:["Two forces acting in the same direction","One force acting through a pivot","Two forces in line with each other","A force and a moment acting at a point"],
   e:"The torque of a couple is one force multiplied by the perpendicular distance between them."},
  {L:3, g:() => { const L = RI(4, 16) / 2, W = RI(5, 60), a = RI(1, L * 2 - 1) / 2, ask = rnd() < 0.5 ? "A" : "B"; const RB = W * a / L, RA = W - RB;
    return nq([`A simply supported beam spans ${fx(L, 1)} m between supports A and B. A ${W} kN point load acts ${fx(a, 1)} m from A. Find the reaction at ${ask}.`],
      ask === "A" ? RA : RB, [ask === "A" ? RB : RA, W / 2, W * a], "kN", `Take moments about A: reaction at B × ${fx(L, 1)} = ${W} × ${fx(a, 1)}, so B = ${sf(RB)} kN. Vertical forces balance, so A = ${W} − ${sf(RB)} = ${sf(RA)} kN.`); }}
 ]},
{id:"p_wpe", lo:3, ac:"3.10", topic:"Work, power and energy",
 tip:"Work = force × distance (J). Power = work ÷ time (W) = voltage × current. Energy is measured in joules. Potential energy = mgh with g = 9.81 m/s².",
 v:[
  {L:1, s:["The unit of power is the:", "Power is measured in:"],
   a:["Watt (one joule per second)"], d:["Joule","Newton","Newton metre per metre","Pascal"], e:"1 W = 1 J/s."},
  {L:1, g:() => { const F = RI(5, 90) * 10, d = RI(3, 60) / 2; const W = F * d;
    return nq([`A force of ${F} N moves a load ${fx(d, 1)} m in the direction of the force. The work done is:`], W, [F / d, W / 1000, W * 10], "J", `W = F × d = ${F} × ${fx(d, 1)} = ${sf(W)} J.`); }},
  {L:1, g:() => { const V = RC([12, 24, 110, 230, 400]), I = RC([0.5, 1.5, 2, 2.5, 4, 6.5, 8, 10, 13]); const P = V * I;
    return nq([`A machine draws ${I} A from a ${V} V supply. Using P = VI, its power is:`], P, [V / I, I / V, P / 1000], "W", `P = ${V} × ${I} = ${sf(P)} W.`); }},
  {L:2, g:() => { const F = RI(10, 90) * 10, d = RI(2, 30), t = RI(4, 40); const P = F * d / t;
    return nq([`A winch pulls with a force of ${F} N through ${d} m in ${t} s. The average power is:`], P, [F * d, F * d * t, F / t], "W", `Work = ${F} × ${d} = ${F * d} J; P = ${F * d} ÷ ${t} = ${sf(P)} W.`); }},
  {L:3, g:() => { const m = RI(10, 100) * 5, h = RI(2, 20), t = RI(5, 40); const P = m * G * h / t;
    return nq([`A hoist lifts a ${m} kg load through ${h} m in ${t} s. Taking g = 9.81 m/s², the useful power output is:`], P, [m * G * h, m * h / t, m * G * h * t], "W", `P = mgh ÷ t = ${m} × 9.81 × ${h} ÷ ${t} = ${sf(P)} W.`); }}
 ]},
{id:"p_friction", lo:3, ac:"3.11", topic:"Friction",
 tip:"Friction force F = μN, where N is the normal reaction (mg on a level surface). Reduce friction with lubrication, smooth surfaces, rolling elements and low-friction pairings such as steel on bronze or PTFE.",
 v:[
  {L:1, s:["Which method reduces friction between sliding surfaces?", "How is friction in a slideway usually reduced?"],
   a:["Lubricating with a suitable oil or grease"], d:["Roughening the surfaces","Increasing the load","Removing all lubricant","Painting the surfaces"], e:"Lubricant separates the surfaces."},
  {L:2, s:["The coefficient of friction (μ) is:", "Which defines the coefficient of friction?"],
   a:["The friction force divided by the normal reaction force"], d:["The normal force divided by the friction force","The mass divided by the force","The speed divided by the force","The area of contact"], e:"μ = F ÷ N and has no units."},
  {L:2, s:["Which material pairing gives low friction for a plain bearing?", "A plain bearing with low friction would use:"],
   a:["A hardened steel shaft running in a bronze or PTFE bush"], d:["A steel shaft running directly in a steel hole, dry","Rubber against rubber","Cast iron against sandpaper","Aluminium against aluminium, dry"], e:"Dissimilar, low-friction pairings reduce wear and seizure."},
  {L:1, g:() => { const mu = RI(10, 80) / 100, N = RI(4, 90) * 10; const F = mu * N;
    return nq([`The coefficient of friction between two surfaces is ${mu}. If the normal force is ${N} N, the friction force is:`], F, [N / mu, mu / N * 1000, N - mu * 100 > 0 ? N - mu * 100 : N * 2], "N", `F = μN = ${mu} × ${N} = ${sf(F)} N.`); }},
  {L:2, g:() => { const m = RI(5, 80), mu0 = RI(10, 70) / 100, F = num(sf(mu0 * m * G)), mu = F / (m * G);
    return nq([`A force of ${sf(F)} N is needed to slide a ${m} kg block at steady speed along a level surface. Taking g = 9.81 m/s², the coefficient of friction is:`], mu, [F / m, m * G / F, F * m / 1000], "", `N = mg = ${m} × 9.81 = ${sf(m * G)} N; μ = F ÷ N = ${sf(F)} ÷ ${sf(m * G)} = ${sf(mu)}.`); }},
  {L:3, g:() => { const m = RI(20, 200), mu = RI(10, 50) / 100, d = RI(2, 25); const W = mu * m * G * d;
    return nq([`A ${m} kg crate is pushed ${d} m at steady speed across a level floor. The coefficient of friction is ${mu}. Taking g = 9.81 m/s², the work done against friction is:`], W, [mu * m * d, m * G * d, mu * m * G], "J", `F = μmg = ${mu} × ${m} × 9.81 = ${sf(mu * m * G)} N; W = F × d = ${sf(W)} J.`); }}
 ]},
{id:"p_expand", lo:3, ac:"3.12", topic:"Thermal expansion",
 tip:"Change in length = α × original length × temperature change. Use the temperature change, not the final temperature. Keep units consistent (mm in gives mm out).",
 v:[
  {L:1, s:["When most metals are heated, they:", "What happens to the length of a steel bar as its temperature rises?"],
   a:["Expand, increasing in length in proportion to the temperature rise"], d:["Contract","Stay exactly the same length","Expand only above 1000°C","Lose mass"], e:"ΔL = αLΔT."},
  {L:1, g:() => { const [nm, a] = RC(EXPCO), L = RI(5, 200) / 10, dT = RI(2, 30) * 10; const dL = a * 1e-6 * L * 1000 * dT;
    return nq([`A ${nm} bar is ${fx(L, 1)} m long. Taking α = ${a} × 10⁻⁶ per °C, find its increase in length when heated through ${dT}°C.`], dL, [dL / 1000, a * 1e-6 * dT * 1000, dL * 10], "mm",
      `ΔL = αLΔT = ${a} × 10⁻⁶ × ${fx(L * 1000, 0)} mm × ${dT} = ${sf(dL)} mm.`); }},
  {L:2, g:() => { const [nm, a] = RC(EXPCO), L = RI(4, 60) * 50, T1 = RC([15, 18, 20, 22]), T2 = RI(8, 40) * 10; const dL = a * 1e-6 * L * (T2 - T1);
    return nq([`A ${nm} rod is ${L} mm long at ${T1}°C. Taking α = ${a} × 10⁻⁶ per °C, find its length at ${T2}°C, to 2 decimal places.`], L + dL, [L - dL, L + a * 1e-6 * L * T2, L + dL * 10], "mm",
      `ΔT = ${T2} − ${T1} = ${T2 - T1}°C; ΔL = ${a} × 10⁻⁶ × ${L} × ${T2 - T1} = ${fx(dL, 3)} mm; new length = ${fx(L + dL, 2)} mm.`, 2); }},
  {L:3, g:() => { const a = 12, d = RI(10, 60) * 5, dl = RI(5, 40) / 100, T0 = 20; const dT = dl / (a * 1e-6 * d);
    return nq([`A steel ring has a bore of ${d} mm at ${T0}°C. It must expand by ${fx(dl, 2)} mm to fit over a shaft. Taking α = 12 × 10⁻⁶ per °C, to what temperature must it be heated?`],
      T0 + dT, [dT, T0 + dT / 10, T0 + dl / (a * 1e-6)], "°C", `ΔT = ΔL ÷ (αL) = ${fx(dl, 2)} ÷ (12 × 10⁻⁶ × ${d}) = ${sf(dT)}°C, so T = ${T0} + ${sf(dT)} = ${sf(T0 + dT)}°C.`); }}
 ]},
{id:"p_heat2", lo:3, ac:"3.13", topic:"Specific and latent heat",
 tip:"Sensible heat: Q = mcΔT. Latent heat: Q = mL, with no temperature change. Take latent heat of fusion of ice as 334 kJ/kg and of vaporisation of water as 2260 kJ/kg when given.",
 v:[
  {L:1, s:["Sensible heat is heat that:", "Heat that causes a rise in temperature is called:"],
   a:["Changes the temperature of a substance"], d:["Changes its state without a temperature change","Is lost to the surroundings only","Is stored in electrical form","Only applies to gases"], e:"Sensible heat can be 'sensed' by a thermometer."},
  {L:2, s:["Latent heat is heat that:", "Which describes latent heat?"],
   a:["Changes the state of a substance without changing its temperature"], d:["Raises the temperature of a solid","Only flows from cold to hot","Is measured in newtons","Changes the mass of a substance"], e:"Melting and boiling take place at constant temperature."},
  {L:2, s:["Specific heat capacity is:", "Which defines specific heat capacity?"],
   a:["The heat needed to raise the temperature of 1 kg of a substance by 1°C"], d:["The heat needed to melt 1 kg of a substance","The total heat stored in a body","The temperature at which a substance boils","The heat lost per second"], e:"Units J/kg°C (or J/kg K)."},
  {L:1, g:() => { const m = RI(5, 200) / 10, dT = RI(5, 80); const Q = m * 4200 * dT / 1000;
    return nq([`How much heat is needed to raise ${fx(m, 1)} kg of water by ${dT}°C? Take c = 4200 J/kg°C.`], Q, [Q * 1000, m * 4200 / 1000, 4200 * dT / 1000], "kJ", `Q = mcΔT = ${fx(m, 1)} × 4200 × ${dT} = ${sf(Q * 1000)} J = ${sf(Q)} kJ.`); }},
  {L:2, g:() => { const ice = rnd() < 0.5, m = RI(5, 60) / 10, Lh = ice ? 334 : 2260; const Q = m * Lh;
    return nq([ice ? `How much heat is needed to melt ${fx(m, 1)} kg of ice at 0°C? Take the specific latent heat of fusion as 334 kJ/kg.` : `How much heat is needed to turn ${fx(m, 1)} kg of water at 100°C into steam? Take the specific latent heat of vaporisation as 2260 kJ/kg.`],
      Q, [m * (ice ? 2260 : 334), Lh / m, Q * 1000], "kJ", `Q = mL = ${fx(m, 1)} × ${Lh} = ${sf(Q)} kJ.`); }},
  {L:2, g:() => { const m = RI(2, 30), c = 490, T0 = RC([15, 18, 20]), Q = num(sf(m * c * RI(10, 200) / 1000)), dT = Q * 1000 / (m * c);
    return nq([`A ${m} kg steel block at ${T0}°C absorbs ${sf(Q)} kJ of heat. Taking c = 490 J/kg°C, its final temperature is:`], T0 + dT, [dT, T0 + Q / (m * c), T0 + Q * 1000 / c], "°C",
      `ΔT = Q ÷ (mc) = ${sf(Q * 1000)} ÷ (${m} × 490) = ${sf(dT)}°C; final temperature = ${T0} + ${sf(dT)} = ${sf(T0 + dT)}°C.`); }},
  {L:3, g:() => { const m = RI(5, 40) / 10, T = RI(10, 60); const Q = m * (334 + 4.2 * T);
    return nq([`Find the heat needed to turn ${fx(m, 1)} kg of ice at 0°C into water at ${T}°C. Take latent heat of fusion = 334 kJ/kg and c(water) = 4.2 kJ/kg°C.`], Q, [m * 334, m * 4.2 * T, m * (334 - 4.2 * T)], "kJ",
      `Melt: ${fx(m, 1)} × 334 = ${sf(m * 334)} kJ; warm: ${fx(m, 1)} × 4.2 × ${T} = ${sf(m * 4.2 * T)} kJ; total = ${sf(Q)} kJ.`); }}
 ]},

/* ================= Outcome 4: Quality control (14) ================= */
{id:"p_quality", lo:4, ac:"4.1", topic:"What quality means",
 tip:"Quality = fitness for purpose and meeting customer expectations: reliability, interchangeability of spares and performance across the product life cycle.",
 v:[
  {L:1, s:["Quality in engineering is best defined as:", "Which is the best definition of quality?"],
   a:["Fitness for purpose: meeting the customer's requirements and specification every time"], d:["Using the most expensive materials","Making products as quickly as possible","Polishing every surface","Inspecting only the final product"], e:"A product is of good quality when it does what the customer needs, consistently."},
  {L:2, s:["Interchangeability means:", "Why does interchangeability matter for spare parts?"],
   a:["Any part from a batch will fit and work in place of another, so spares can be supplied"], d:["Parts can be painted any colour","Every part is hand-fitted to its assembly","Parts can be swapped between different products","Parts are made from different materials"], e:"This depends on working to tolerances."},
  {L:2, s:["Reliability means:", "A reliable product is one that:"],
   a:["Continues to perform its function over its expected life"], d:["Is the cheapest available","Looks attractive","Is made quickly","Has the most features"], e:"Reliability is part of the customer's view of quality."},
  {L:3, s:["Why might a customer's perception of quality differ from the specification?", "Customers judge quality on:"],
   a:["Appearance, reliability and service matter to them as well as measured conformance"], d:["Customers never read specifications so quality does not matter","Only the price affects perception","Specifications always match perception exactly","Perception only depends on the colour"], e:"Quality is about meeting expectations as well as numbers on a drawing."},
  {L:3, s:["Considering the product life cycle in quality means:", "Quality across the product life cycle covers:"],
   a:["Design, manufacture, use, maintenance and disposal of the product"], d:["Only final inspection","Only the warranty period","Only packaging","Only the raw materials"], e:"Quality decisions at design stage affect the whole life."}
 ]},
{id:"p_inspdef", lo:4, ac:"4.2", topic:"Inspection and quality control defined",
 tip:"Inspection = examining, measuring or testing and judging against requirements. Quality control = the wider system of checks and actions throughout manufacture.",
 v:[
  {L:1, s:["Inspection is:", "Which defines inspection?"],
   a:["Examining, measuring or testing a product and comparing it with the specified requirements"], d:["Designing a new product","Ordering materials","Repairing a machine","Setting the selling price"], e:"Inspection judges conformance."},
  {L:2, s:["Quality control is:", "Which defines quality control?"],
   a:["The system of checks and actions applied throughout manufacture to make sure products meet requirements"], d:["A single check at the end of the line","The sales team's customer survey","Only the paperwork for deliveries","The maintenance schedule"], e:"Quality control covers every stage."},
  {L:3, s:["What is the difference between inspection and quality control?", "How do inspection and quality control relate?"],
   a:["Inspection checks items; quality control is the wider system that uses inspection results to keep the process right"], d:["They are exactly the same","Quality control is only done by customers","Inspection is only done after delivery","Quality control never uses measurements"], e:"Inspection provides data; quality control acts on it."}
 ]},
{id:"p_qcprin", lo:4, ac:"4.3", topic:"Principles of quality control and sampling",
 tip:"Apply quality control at every stage. Random samples give every item an equal chance of selection. Increase sampling when a process is unstable. Check the first part off before running a batch.",
 v:[
  {L:1, s:["Quality control should be applied:", "At which stages should quality be controlled?"],
   a:["At all stages: incoming materials, during manufacture and at final inspection"], d:["Only at final inspection","Only when a customer complains","Only on the first day of production","Only on Fridays"], e:"Finding problems early is cheaper."},
  {L:2, s:["Why are inspection samples chosen at random?", "The purpose of random sampling is to:"],
   a:["Give every item an equal chance of selection so the sample represents the batch"], d:["Make inspection quicker by choosing the best parts","Only check items from the top of the box","Avoid recording results","Choose the items the operator prefers"], e:"Picking easy items biases the result."},
  {L:3, s:["Sampling frequency should be increased when:", "When should more frequent inspection be introduced?"],
   a:["The process is unstable or defects have been found"], d:["The process has run perfectly for months","The operator is experienced","The batch is small and simple","The customer has not asked"], e:"More checks are needed until the process is shown to be under control."},
  {L:2, s:["Checking the first component from a new machine set-up before running the batch is called:", "What is first-off inspection?"],
   a:["First-off inspection"], d:["Final inspection","Random sampling","Calibration","Quarantine"], e:"It confirms the set-up before many parts are made."}
 ]},
{id:"p_inward", lo:4, ac:"4.4", topic:"Inward inspection and documentation",
 tip:"Check incoming goods against the order and specification: quantity, dimensions, certificates, batch numbers. Quarantine anything doubtful until resolved. Batch numbers give traceability.",
 v:[
  {L:1, s:["Why are incoming materials and components inspected?", "The main reason for inward inspection is to:"],
   a:["Make sure they match the order and specification before they are used"], d:["Delay production","Count the packaging","Check the delivery driver's licence","Increase the amount of stock"], e:"Using wrong material wastes all later work."},
  {L:2, s:["Material arrives without the certificate the order requires. The correct action is to:", "A delivery is missing its required material certificate. What should happen?"],
   a:["Quarantine it and query the supplier until the documents are received"], d:["Use it anyway if it looks right","Throw it away","Return it without telling anyone","Remove the labels"], e:"Material without required documents cannot be released."},
  {L:2, s:["A delivery (advice) note is checked against:", "What should a delivery note be compared with?"],
   a:["The purchase order, for item, quantity and specification"], d:["The weather forecast","The company accounts","A Gantt chart","The fire risk assessment"], e:"This catches wrong items and short deliveries."},
  {L:3, s:["Batch numbers on materials allow:", "Why are batch numbers recorded?"],
   a:["Traceability, so faulty material can be traced to its source and other affected items found"], d:["The price to be calculated","The material to be painted","Faster delivery","The drawing to be scaled"], e:"Traceability supports recalls and investigations."}
 ]},
{id:"p_goodsin", lo:4, ac:"4.5", topic:"Incoming raw materials inspection department",
 tip:"Goods inwards inspection checks, accepts or rejects, and records incoming goods. Uninspected or rejected goods are quarantined and labelled; suppliers are informed of rejections.",
 v:[
  {L:1, s:["The main function of an incoming raw materials inspection department is to:", "What does the goods inwards inspection department do?"],
   a:["Check, accept or reject incoming goods and record the results before they go to stores"], d:["Sell finished products","Design new components","Repair machines","Set wages"], e:"Only accepted goods are released."},
  {L:2, s:["Goods waiting to be inspected should be kept:", "Where should uninspected deliveries be stored?"],
   a:["In a separate, clearly labelled quarantine area"], d:["Mixed in with accepted stock","At the machines ready for use","Outside in the yard","In the office"], e:"Segregation stops uninspected goods being used."},
  {L:3, s:["Rejected incoming material should be:", "What happens to incoming material that fails inspection?"],
   a:["Labelled, segregated and recorded, with the supplier informed for return or replacement"], d:["Used for urgent jobs only","Hidden to avoid paperwork","Mixed with good stock","Sold as scrap without records"], e:"Records support supplier performance reviews."},
  {L:2, s:["Spot checks on incoming bar stock would include:", "Which checks are made on incoming bar?"],
   a:["Dimensions, material identification and condition against the order"], d:["The colour of the delivery van","The supplier's share price","The driver's working hours","Nothing, if the supplier is regular"], e:"Spot and random checks confirm the order is correct."}
 ]},
{id:"p_calib", lo:4, ac:"4.6", topic:"Validating and calibrating equipment",
 tip:"Calibration compares an instrument with a traceable reference standard at regular, controlled intervals. Instruments drift and can be damaged, so recheck after any knock.",
 v:[
  {L:1, s:["Measuring equipment is calibrated to:", "The purpose of calibrating a micrometer is to:"],
   a:["Make sure its readings are accurate by comparing it with a traceable reference standard"], d:["Clean it","Make it look new","Increase its range","Replace its battery"], e:"Calibration confirms accuracy."},
  {L:2, s:["Calibration records must be traceable to:", "Calibration should be traceable to:"],
   a:["National or international measurement standards"], d:["The operator's own rule","The supplier's catalogue","The company logo","Any other micrometer in the workshop"], e:"Traceability links every measurement to recognised standards."},
  {L:2, s:["A micrometer is dropped on the floor. Before it is used again it should be:", "What should happen to a measuring instrument that has been dropped?"],
   a:["Checked and, if necessary, recalibrated"], d:["Used as normal","Oiled and put back","Used only for rough work without records","Thrown away immediately"], e:"Impact can upset accuracy without visible damage."},
  {L:3, s:["Why must calibration be carried out at regular, controlled intervals?", "The reason for set calibration intervals is that:"],
   a:["Instruments drift with use and wear, so errors must be found before they affect products"], d:["Calibration certificates expire legally after a week","It keeps the inspectors busy","Customers like to see stickers","Instruments improve with age"], e:"Regular checks limit how many products could be affected."},
  {L:3, s:["Zero error on an external micrometer is checked by:", "How is a micrometer checked for zero error?"],
   a:["Closing the faces (or using a setting standard) and checking it reads zero"], d:["Measuring a random part","Weighing it","Checking the thread pitch with a gauge","Comparing its colour with another"], e:"Any reading at closure is a zero error to correct."}
 ]},
{id:"p_approval", lo:4, ac:"4.7", topic:"Checking equipment is approved for use",
 tip:"Check the calibration label or record before use. Equipment past its date must not be used: label it out of use and send for calibration. If it was found out of calibration, trace and recheck affected products.",
 v:[
  {L:1, s:["How can you tell that a torque wrench is approved for use?", "Before using a torque wrench you should check:"],
   a:["Its calibration label or record shows it is within its due date"], d:["It is the newest one","It is the heaviest","It has been cleaned","Its colour"], e:"The label shows the calibration due date."},
  {L:1, s:["A pressure gauge is past its calibration due date. You should:", "What should you do with gauges past their approval date?"],
   a:["Not use it; label it out of use and send it for calibration"], d:["Use it carefully","Use it if the reading looks sensible","Peel off the label","Lend it to another department"], e:"Out-of-date equipment cannot be relied on."},
  {L:2, s:["Which items in the unit range need regular approval checks?", "Which equipment must be within its approval date before use?"],
   a:["Torque wrenches, lifting equipment, pressure gauges, micrometers and vernier instruments"], d:["Only hammers and files","Only office equipment","Only personal tools","Only new equipment"], e:"These are listed in the unit range."},
  {L:3, s:["Parts were checked with a vernier later found to be out of calibration. What should happen?", "A gauge used for inspection is found to be inaccurate. What else must be done?"],
   a:["Report it so parts measured since its last good calibration can be identified and rechecked"], d:["Nothing; recalibrate it and carry on","Only replace the battery","Throw the gauge away and say nothing","Reduce the tolerance on future parts"], e:"Earlier results may be wrong, so affected products must be traced."}
 ]},
{id:"p_fitness", lo:4, ac:"4.8", topic:"Standards and fitness for purpose",
 tip:"Engineering standards set agreed requirements and test methods. A product conforms when it meets every requirement of the specification and standard it is made to.",
 v:[
  {L:1, s:["Conforming to a standard means:", "A product that conforms to a standard:"],
   a:["Meets all the requirements stated in that standard"], d:["Meets most of the requirements","Is the cheapest option","Has been painted","Was made by an experienced person"], e:"Every requirement must be met."},
  {L:2, s:["How do engineering standards help decide whether a product is fit for purpose?", "Standards help judge fitness for purpose because they:"],
   a:["Set agreed requirements and test methods that the product can be measured against"], d:["Tell you the selling price","Replace the need to test","Only describe packaging","Are opinions of the operator"], e:"Objective requirements remove guesswork."},
  {L:3, s:["A pressure vessel is made to a recognised design standard. Why does this matter for fitness for purpose?", "Why is a recognised standard important for safety-critical products?"],
   a:["It sets proven design, material and testing requirements, so conformance gives confidence it is safe"], d:["It guarantees the vessel will never fail in any circumstances","It means no inspection is needed","It reduces the price","It only affects the paint system"], e:"Standards capture proven practice and testing."}
 ]},
{id:"p_nonconf", lo:4, ac:"4.9 / 4.17", topic:"Non-conformance: re-work, adjust or scrap",
 tip:"Stop, segregate and report non-conforming items. Re-work if it can still be brought within specification, adjust the process if it is drifting, scrap if it cannot be corrected (or seek a concession).",
 v:[
  {L:1, s:["When required performance standards are not met, the first step is to:", "You find that parts do not meet the specification. What do you do first?"],
   a:["Stop, segregate the non-conforming items and report it"], d:["Carry on and hope the next ones are better","Mix them with good parts","Scrap the whole order without telling anyone","Change the drawing yourself"], e:"Containment comes first."},
  {L:1, s:["A part is oversize on a diameter that can still be machined down to size. The recommended action is:", "An outside diameter is slightly oversize. It should be:"],
   a:["Re-work"], d:["Scrap","Accept as it is","Adjust the drawing","Paint it"], e:"Removing more material can bring it within limits."},
  {L:2, s:["A shaft has been turned undersize on a critical bearing diameter. The usual recommendation is:", "An outside diameter has been machined below its lower limit. What is usually recommended?"],
   a:["Scrap, or refer it to the responsible person for a concession, because material cannot be added back"], d:["Re-work by machining it again","Adjust the micrometer","Accept it without telling anyone","Polish it"], e:"Undersize external features cannot simply be re-machined."},
  {L:2, s:["A machine is producing parts drifting towards the upper limit. The best action is to:", "Measurements show a steady drift towards a limit. What should be done?"],
   a:["Adjust the machine setting before parts go out of tolerance"], d:["Wait until parts are rejected","Scrap all parts made today","Change the tolerance","Stop measuring"], e:"Adjustment prevents non-conformance."},
  {L:3, s:["Which factors decide between re-work and scrap?", "When recommending re-work or scrap, you consider:"],
   a:["Whether the fault can be corrected to meet the specification, and the cost and time compared with a new part"], d:["Only which option is quickest","The operator's preference","Whether anyone will notice","Only the material colour"], e:"Re-work must restore conformance and be worthwhile."}
 ]},
{id:"p_authority", lo:4, ac:"4.10", topic:"Limits of authority",
 tip:"Limits of authority define who may approve re-work, adjustment or scrap. If a decision is beyond your authority, quarantine the items and refer them to the person who can decide.",
 v:[
  {L:1, s:["Limits of authority mean:", "What are limits of authority?"],
   a:["The decisions an individual is allowed to make, such as whether they can approve re-work or scrap"], d:["The maximum size of a part","The highest temperature a machine can reach","The longest shift allowed","The number of tools a person may use"], e:"They protect quality and cost decisions."},
  {L:2, s:["An operator finds a batch out of tolerance but is not authorised to scrap it. They should:", "What should you do if a decision is beyond your authority?"],
   a:["Quarantine it and refer it to the person with authority, such as the inspector or supervisor"], d:["Scrap it anyway","Send it to the customer","Hide it","Re-work it without telling anyone"], e:"Refer upwards and record it."},
  {L:3, s:["Why are limits of authority set for re-work and scrap decisions?", "The reason for defining limits of authority is to:"],
   a:["Make sure decisions with cost, safety or customer impact are made by competent, accountable people"], d:["Slow production down","Avoid keeping records","Let anyone decide","Reduce the number of inspectors"], e:"Accountability is a key part of quality control."}
 ]},
{id:"p_inform", lo:4, ac:"4.11 / 4.12", topic:"Reporting deviations and documenting actions",
 tip:"Inform the responsible person of any deviation and document every agreed and completed action. A customer's written acceptance of a deviation is a concession.",
 v:[
  {L:1, s:["If a product deviates from the standard you should:", "What is required when a deviation from the standard is found?"],
   a:["Inform the responsible person and record the deviation"], d:["Fix it quietly","Ignore it if it is small","Tell only your colleagues","Wait for the customer to notice"], e:"Deviations must be visible to those responsible."},
  {L:2, s:["Why must all agreed actions on non-conforming products be documented?", "The reason for recording decisions on non-conforming items is to:"],
   a:["Give a traceable record of what was decided, by whom, and what was done"], d:["Fill time","Hide mistakes","Avoid customer contact","Increase paperwork for its own sake"], e:"Records support audits and later investigations."},
  {L:3, s:["A customer agrees in writing to accept parts slightly outside tolerance. This agreement is called a:", "Written permission to use or release non-conforming product is a:"],
   a:["Concession"], d:["Calibration","Quarantine","Tally","Permit to work"], e:"A concession is recorded and applies only to the items agreed."}
 ]},
{id:"p_records", lo:4, ac:"4.13 / 4.15", topic:"Quality records and completing documents",
 tip:"Record the actual result, instrument, date and signature. Correct errors with a single line so the original stays readable, then initial and date. Records prove conformance and give traceability.",
 v:[
  {L:1, s:["Quality records are important because they:", "Why are inspection records kept?"],
   a:["Prove what was inspected, the results and who did it, giving traceability"], d:["Make the office look busy","Replace the need for inspection","Are only needed for new staff","Are thrown away after each shift"], e:"Records are evidence of conformance."},
  {L:2, s:["When recording an inspection result you should:", "Which is correct practice when completing an inspection record?"],
   a:["Write the actual measured value, the date, the instrument used and sign it"], d:["Write 'OK' only","Fill it in at the end of the week from memory","Use pencil so it can be changed","Leave it unsigned"], e:"Actual values allow trends and later checks."},
  {L:3, s:["An entry on an inspection record is wrong. The correct way to correct it is to:", "How should a mistake on a quality record be corrected?"],
   a:["Strike it through with a single line so it stays readable, write the correction, then initial and date it"], d:["Use correction fluid","Tear out the page","Scribble over it","Write over the top of it"], e:"The original must remain visible so the record can be trusted."},
  {L:2, s:["At the end of a task, an inspected item can be:", "Which routes can an item take after inspection?"],
   a:["Passed to stores or the next department, or marked for re-work, adjustment, scrap or salvage"], d:["Only sent to scrap","Only returned to the supplier","Left at the machine without labels","Taken home for checking"], e:"The unit range lists these end-of-task routes."}
 ]},
{id:"p_iso9000", lo:4, ac:"4.14", topic:"The ISO 9000 series",
 tip:"ISO 9000 series = quality management systems. ISO 9001 is the certifiable standard. Key ideas: customer focus, process approach, continual improvement. (ISO 14001 is environmental; ISO 45001 is health and safety.)",
 v:[
  {L:1, s:["The ISO 9000 series of standards deals with:", "What is the ISO 9000 family about?"],
   a:["Quality management systems"], d:["Environmental management systems","Occupational health and safety","Welding symbols","Fire extinguisher colours"], e:"ISO 14001 is environmental and ISO 45001 is health and safety."},
  {L:2, s:["Which standard in the ISO 9000 family is used for certification?", "Companies are certified to which quality standard?"],
   a:["ISO 9001"], d:["ISO 9000","ISO 9004","ISO 14001","ISO 45001"], e:"ISO 9000 covers vocabulary and principles; ISO 9001 sets the requirements for certification."},
  {L:2, s:["ISO 9001 certification shows that a company:", "What does ISO 9001 certification demonstrate?"],
   a:["Has a documented quality management system that is independently audited"], d:["Never makes defective parts","Uses the cheapest suppliers","Has no need to inspect","Is a large company"], e:"Certification is about the system, not a guarantee of zero defects."},
  {L:3, s:["A key principle of ISO 9001 is:", "Which is one of the principles behind ISO 9001?"],
   a:["Continual improvement, with a strong customer focus"], d:["Inspection only at the end of the line","Avoiding written procedures","Minimising customer contact","Changing processes without records"], e:"Plan, Do, Check, Act drives improvement."}
 ]},
{id:"p_results", lo:4, ac:"4.16", topic:"Interpreting measurement results",
 tip:"Work out the limits first (nominal minus and plus the tolerance). A reading equal to a limit is acceptable; anything beyond it is not. Compare every reading, not just the average.",
 v:[
  {L:1, g:() => { const N = RI(20, 120), t = RC([5, 10, 20]); const lo = N * 100 - t, hi = N * 100 + t, f = h => fx(h / 100, 2);
    const ok = lo + RI(1, 2 * t - 1), bad = [hi + RI(1, 6), lo - RI(1, 6), hi + RI(7, 15)];
    return {s:[`A diameter is specified as ${N} ± ${fx(t / 100, 2)} mm. Which measurement is acceptable?`], a:[f(ok) + " mm"], d:[...new Set(bad.map(b => f(b) + " mm"))].filter(x => x !== f(ok) + " mm"),
      e:`Limits: ${f(lo)} to ${f(hi)} mm. Only ${f(ok)} mm lies within them.`}; }},
  {L:2, g:() => { const N = RI(20, 80), t = RC([5, 10]); const lo = N * 100 - t, hi = N * 100 + t, n = 8;
    const vals = Array.from({length:n}, () => lo - 6 + RI(0, 2 * t + 12)); const rej = vals.filter(v => v < lo || v > hi).length;
    const D = Array.from({length:n + 1}, (_, i) => i).filter(x => x !== rej).sort((x, y) => Math.abs(x - rej) - Math.abs(y - rej) || x - y).slice(0, 3).map(String);
    return {s:[`Limits of size are ${fx(lo / 100, 2)} mm to ${fx(hi / 100, 2)} mm. Eight parts measure: ${vals.map(v => fx(v / 100, 2)).join(", ")} mm. How many must be rejected?`], a:[String(rej)], d:D,
      e:`Any reading below ${fx(lo / 100, 2)} or above ${fx(hi / 100, 2)} is rejected: ${rej} part${rej === 1 ? "" : "s"}.`}; }},
  {L:3, g:() => { const N = RI(10, 60); const v = Array.from({length:5}, () => N * 1000 + RI(-30, 30)); const mean = v.reduce((a, b) => a + b, 0) / 5;
    const sorted = v.slice().sort((a, b) => a - b), med = sorted[2], mid = (sorted[0] + sorted[4]) / 2, f3 = x => fx(x / 1000, 3);
    const D = [...new Set([f3(med), f3(mid), f3((mean * 5 - v[4]) / 4)])].filter(x => x !== f3(mean)); while (D.length < 3) D.push(f3(mean + (D.length + 1) * 7));
    return {s:[`Five readings of a diameter are ${v.map(f3).join(", ")} mm. The mean diameter, to 3 decimal places, is:`], a:[f3(mean) + " mm"], d:D.slice(0, 3).map(x => x + " mm"),
      e:`Add the readings and divide by 5: ${f3(v.reduce((a, b) => a + b, 0))} ÷ 5 = ${f3(mean)} mm.`}; }},
  {L:3, s:["On a control chart, a point falls outside the control limits. This shows that:", "What does a point outside the control limits on a control chart indicate?"],
   a:["The process may be out of control and should be investigated"], d:["The process is working perfectly","The gauge must be thrown away","The drawing tolerance should be widened","Nothing; it can be ignored"], e:"Control charts give early warning before parts go out of tolerance."}
 ]}
];

if (typeof module !== "undefined") module.exports = {LOS302, BANK302};
