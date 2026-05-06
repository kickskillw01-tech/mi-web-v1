import React, { useState, useMemo } from "react";
import {
  Filter,
  History,
  ListTree,
  ArrowLeftRight,
  Box,
  Download,
  Search,
  ChevronRight,
  ChevronDown,
  Home,
  Database,
  FileJson,
  Code,
  Info,
  ChevronUp,
} from "lucide-react";

// ==========================================
// DATOS EXTRAÍDOS DEL HTML
// ==========================================
const gsimData = {
  fam: {
    title: "01 — Classification Family",
    rows: [
      [
        "Propósito",
        "Agrupa series de clasificaciones relacionadas temáticamente",
      ],
      ["name", 'Nombre de la familia (ej. "Familia CIIU")'],
      ["description", "Descripción del ámbito temático"],
      ["maintainer", "INEI / UNSD"],
      ["language", "es, en (ISO 639)"],
      ["hasClassificationSeries", "→ 1..N Classification Series"],
    ],
  },
  ser: {
    title: "02 — Classification Series",
    rows: [
      [
        "Propósito",
        "Conjunto de todas las versiones de una clasificación (ej. serie CIIU Rev.1 a Rev.4)",
      ],
      ["name", '"Serie CIIU"'],
      ["isMemberOf", "→ Classification Family"],
      ["subject", "Actividades económicas"],
      ["internationalRef", "ISIC (UNSD)"],
      ["hasVersion", "→ 1..N Classification Version"],
    ],
  },
  ver: {
    title: "03 — Classification Version",
    rows: [
      ["Propósito", "Una revisión específica con su vigencia temporal"],
      ["version", '"Rev. 4", "Rev. 3.1"'],
      ["validFrom", "2008-01-01"],
      ["validTo", "–– (vigente)"],
      ["replaces", "→ CIIU Rev. 3.1"],
      ["numberOfLevels", "4"],
      ["isMaintainedBy", "UNSD → INEI (Perú)"],
    ],
  },
  itm: {
    title: "04 — Classification Item",
    rows: [
      [
        "Propósito",
        "Categoría individual dentro de una versión (código + etiqueta)",
      ],
      ["code", '"0111", "A", "10"'],
      ["label", "Descripción oficial multilingüe"],
      ["level", "→ Classification Level"],
      ["parent", "→ Classification Item padre"],
      ["hasIndexEntry", "→ N Classification Index"],
    ],
  },
  lvl: {
    title: "05 — Classification Level",
    rows: [
      ["Propósito", "Define cada nivel jerárquico de la estructura"],
      ["levelNumber", "1=Sección, 2=División, 3=Grupo, 4=Clase"],
      ["label", '"Sección", "División", "Grupo", "Clase"'],
      ["codePattern", "A / 01 / 011 / 0111"],
      ["isHierarchical", "true"],
    ],
  },
  cor: {
    title: "06 — Correspondence Table",
    rows: [
      [
        "Propósito",
        "Tabla de correspondencia entre dos versiones o clasificaciones",
      ],
      ["sourceVersion", "→ CIIU Rev. 3.1"],
      ["targetVersion", "→ CIIU Rev. 4"],
      ["validFrom", "2008-01-01"],
      ["correspondenceType", "1:1, 1:N, M:N"],
      ["hasMaps", "→ N Correspondence Map"],
    ],
  },
  idx: {
    title: "07 — Classification Index",
    rows: [
      [
        "Propósito",
        "Lista de términos, sinónimos y productos asociados a un item",
      ],
      ["text", '"quinua", "maíz morado", "arroz"'],
      ["type", "Sinónimo / Producto / Ejemplo"],
      ["language", "es / en / qu (quechua)"],
      ["linksTo", "→ Classification Item"],
    ],
  },
  map: {
    title: "08 — Correspondence Map",
    rows: [
      [
        "Propósito",
        "Entrada individual del mapeo entre dos ítems de clasificación",
      ],
      ["sourceItem", "→ Classification Item (origen)"],
      ["targetItem", "→ Classification Item (destino)"],
      ["mappingType", "exact / partial / none"],
      ["notes", "Notas explicativas de la correspondencia"],
    ],
  },
};

const verData = {
  rev1: {
    name: "CIIU Revisión 1",
    desc: "Primera versión internacional de la clasificación de actividades económicas.",
    year: "1958",
    sec: "10",
    cls: "~80",
    status: "Histórica",
    changes:
      "Primera sistematización internacional de actividades económicas por ONU. Marco inicial de referencia.",
  },
  rev2: {
    name: "CIIU Revisión 2",
    desc: "Segunda revisión con mayor desagregación del sector industrial.",
    year: "1968",
    sec: "10",
    cls: "~100",
    status: "Histórica",
    changes:
      "Ampliación del sector industrial. Mayor desagregación de manufactura y servicios básicos.",
  },
  rev3: {
    name: "CIIU Revisión 3",
    desc: "Tercera revisión. Adaptada por muchos INE latinoamericanos como versión base.",
    year: "1989",
    sec: "17",
    cls: "291",
    status: "Histórica",
    changes:
      "Incorporación de nuevas actividades de servicios. Base para adaptaciones nacionales en la región.",
  },
  rev3_1: {
    name: "CIIU Revisión 3.1",
    desc: "Actualización menor de la Rev. 3. Vigente en Perú hasta adopción de Rev. 4.",
    year: "2002",
    sec: "17",
    cls: "291",
    status: "Reemplazada",
    changes:
      "Ajustes menores en codificación. Sin cambios estructurales significativos respecto a Rev.3.",
  },
  rev4: {
    name: "CIIU Revisión 4",
    desc: "Cuarta revisión. Versión de referencia internacional vigente. Adoptada por el INEI.",
    year: "2008",
    sec: "21",
    cls: "419",
    status: "Vigente en INEI",
    changes:
      "Nueva sección J (TIC) · Nueva sección M (Profesionales/Científicos) · Reestructuración financiero · Mayor desagregación de servicios TIC",
  },
};

const familiesData = [
  {
    id: "ciiu",
    domain: "economico",
    code: "CIIU",
    name: "Clasificación Industrial Internacional Uniforme",
    meta: "Actividades económicas · ISIC · OIT / UNSD",
    tags: ["Económico", "4 versiones"],
    fields: [
      ["Organismo responsable", "Naciones Unidas (UNSD)"],
      ["Versión vigente INEI", "Rev. 4 (desde 2008)"],
      ["Niveles jerárquicos", "Sección → División → Grupo → Clase"],
      ["Adaptación nacional", "CIIU-Perú adaptada"],
    ],
    terms:
      "ciiu clasificación industrial internacional uniforme actividades económicas isic oit unsd",
  },
  {
    id: "cpc",
    domain: "economico",
    code: "CPC",
    name: "Clasificación Central de Productos",
    meta: "Productos y servicios · UNSD",
    tags: ["Económico", "3 versiones"],
    fields: [
      ["Organismo responsable", "UNSD"],
      ["Versión vigente", "Ver. 2.1 (2015)"],
      ["Niveles", "Sección → División → Grupo → Clase → Subclase"],
      ["Relación", "Compatible con CIIU Rev.4 y SA"],
    ],
    terms: "cpc clasificación central productos servicios unsd",
  },
  {
    id: "cno",
    domain: "social",
    code: "CNO",
    name: "Clasificación Nacional de Ocupaciones",
    meta: "Ocupaciones y empleos · Basada en ISCO-08 · OIT",
    tags: ["Social", "2 versiones"],
    fields: [
      ["Base internacional", "ISCO-08 (OIT)"],
      ["Versión vigente", "CNO 2015"],
      ["Niveles", "Gran Grupo → Sub-Grupo → Grupo Primario"],
      ["Uso principal", "Encuestas de hogares, Censo"],
    ],
    terms: "cno ocupaciones empleo isco oit",
  },
  {
    id: "cie",
    domain: "social",
    code: "CIE",
    name: "Clasificación Internacional de Enfermedades",
    meta: "Salud y mortalidad · ICD · OMS/WHO",
    tags: ["Social", "2 versiones"],
    fields: [
      ["Organismo", "OMS / WHO"],
      ["Versión vigente", "CIE-11 (2022)"],
      ["Versión previa", "CIE-10 (en uso paralelo hasta 2025)"],
      ["Uso principal", "Estadísticas vitales, MINSA"],
    ],
    terms: "cie enfermedades salud mortalidad icd oms",
  },
  {
    id: "ubigeo",
    domain: "territorial",
    code: "UBIGEO",
    name: "Código de Ubicación Geográfica",
    meta: "Divisiones territoriales del Perú · INEI",
    tags: ["Territorial", "Vigente"],
    fields: [
      ["Niveles", "Departamento → Provincia → Distrito"],
      ["Total unidades", "1 874 distritos"],
      ["Formato código", "150101 (6 dígitos)"],
      ["Fuente", "INEI · Dirección de Censos"],
    ],
    terms: "ubigeo código ubicación geográfica departamento provincia distrito",
  },
  {
    id: "arcel",
    domain: "economico",
    code: "ARANCEL",
    name: "Nomenclatura Arancelaria Nacional",
    meta: "Comercio exterior · Basada en SA 2022 · OMA",
    tags: ["Económico", "Vigente"],
    fields: [
      ["Base internacional", "Sistema Armonizado (SA 2022)"],
      ["Administrado por", "SUNAT / MINCETUR"],
      ["Uso", "Estadísticas de comercio exterior"],
      ["Relación CIIU", "Via tabla de correspondencia CIIU-SA"],
    ],
    terms:
      "arancel nomenclatura comercio exterior sa sistema armonizado oma sunat",
  },
];

// ==========================================
// COMPONENTES PRINCIPALES
// ==========================================

export default function App() {
  const [currentView, setCurrentView] = useState("landing");

  if (currentView === "landing") {
    return <LandingPage onNavigate={setCurrentView} />;
  }

  return <Dashboard currentView={currentView} onNavigate={setCurrentView} />;
}

// ------------------------------------------
// 1. CARÁTULA PRINCIPAL (LANDING PAGE)
// ------------------------------------------
function LandingPage({ onNavigate }) {
  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans">
      {/* Encabezado */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
        <div className="flex items-center gap-3">
          <div className="bg-[#D32F2F] text-white font-bold text-lg px-3 py-1 rounded flex items-center gap-2 tracking-wide">
            <span className="w-2 h-2 bg-white rounded-full inline-block"></span>{" "}
            INEI
          </div>
          <div className="flex flex-col">
            <h1 className="text-[15px] font-black text-[#1E293B] leading-none tracking-tight">
              SISTEMA DE CLASIFICACIONES
            </h1>
            <span className="text-[11px] text-slate-400 font-bold mt-0.5">
              MODELO GSIM V2.0
            </span>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="max-w-6xl mx-auto px-4 mt-8">
        <div className="bg-[#1C3664] rounded-2xl p-10 shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-4xl font-extrabold text-white mb-1 tracking-tight">
              Sistema de
            </h2>
            <h2 className="text-5xl font-black text-[#60A5FA] italic mb-6 tracking-tight">
              Clasificaciones Estadísticas
            </h2>

            <p className="text-slate-300 text-lg max-w-2xl leading-relaxed mb-12">
              Consulta centralizada de nomenclaturas oficiales del Perú,
              estructurada bajo los 8 objetos conceptuales del estándar{" "}
              <strong className="text-white">GSIM</strong>.
            </p>

            <div className="flex flex-wrap gap-10">
              <div>
                <div className="text-3xl font-black text-white">4</div>
                <div className="text-xs font-bold text-blue-300 uppercase tracking-widest mt-1">
                  Dominios
                </div>
              </div>
              <div>
                <div className="text-3xl font-black text-white">6</div>
                <div className="text-xs font-bold text-blue-300 uppercase tracking-widest mt-1">
                  Familias Activas
                </div>
              </div>
              <div>
                <div className="text-3xl font-black text-white">7+</div>
                <div className="text-xs font-bold text-blue-300 uppercase tracking-widest mt-1">
                  Series Maestras
                </div>
              </div>
              <div>
                <div className="text-3xl font-black text-[#4ADE80]">GSIM</div>
                <div className="text-xs font-bold text-blue-300 uppercase tracking-widest mt-1">
                  Estándar OCDE
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tarjetas de Navegación */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8 mb-12">
          <button
            onClick={() => onNavigate("familia")}
            className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all text-left flex flex-col items-start group"
          >
            <div className="bg-blue-50 text-blue-600 p-3 rounded-xl mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Filter size={24} strokeWidth={2.5} />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">
              1. Familias por Dominio
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Explora las 6 familias activas filtradas por dominio (Económico,
              Social, Territorial).
            </p>
          </button>

          <button
            onClick={() => onNavigate("versiones")}
            className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all text-left flex flex-col items-start group"
          >
            <div className="bg-amber-50 text-amber-600 p-3 rounded-xl mb-4 group-hover:bg-amber-500 group-hover:text-white transition-colors">
              <History size={24} strokeWidth={2.5} />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">
              2. Versiones e Historial
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Línea de tiempo interactiva con las revisiones históricas (Ej:
              CIIU 1958-2008).
            </p>
          </button>

          <button
            onClick={() => onNavigate("categorias")}
            className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all text-left flex flex-col items-start group"
          >
            <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl mb-4 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
              <ListTree size={24} strokeWidth={2.5} />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">
              3. Categorías y Jerarquía
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Árbol de 4 niveles con detalles de inclusión, exclusión y
              descargas.
            </p>
          </button>

          <button
            onClick={() => onNavigate("correspondencias")}
            className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all text-left flex flex-col items-start group"
          >
            <div className="bg-purple-50 text-purple-600 p-3 rounded-xl mb-4 group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <ArrowLeftRight size={24} strokeWidth={2.5} />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">
              4. Correspondencias
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Tablas de mapeo entre revisiones con codificación visual de
              relación (1:1, 1:N).
            </p>
          </button>

          <button
            onClick={() => onNavigate("modelo")}
            className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all text-left flex flex-col items-start group"
          >
            <div className="bg-slate-100 text-slate-600 p-3 rounded-xl mb-4 group-hover:bg-slate-700 group-hover:text-white transition-colors">
              <Box size={24} strokeWidth={2.5} />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">
              5. Modelo Conceptual GSIM
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Conoce la implementación de los 8 objetos de información
              estadística del estándar.
            </p>
          </button>

          <button
            onClick={() => onNavigate("exportar")}
            className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all text-left flex flex-col items-start group"
          >
            <div className="bg-sky-50 text-sky-600 p-3 rounded-xl mb-4 group-hover:bg-sky-500 group-hover:text-white transition-colors">
              <Download size={24} strokeWidth={2.5} />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">
              6. Exportar / API SDMX
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Accede a descargas estructuradas en formatos XML, JSON, CSV y RDF.
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------
// 2. DASHBOARD (CONTENIDO HTML EXTRAÍDO)
// ------------------------------------------
function Dashboard({ currentView, onNavigate }) {
  const renderPanel = () => {
    switch (currentView) {
      case "familia":
        return <PanelFamilia />;
      case "versiones":
        return <PanelVersiones />;
      case "categorias":
        return <PanelCategorias />;
      case "correspondencias":
        return <PanelCorrespondencias />;
      case "modelo":
        return <PanelModelo />;
      case "exportar":
        return <PanelExportar />;
      default:
        return <PanelFamilia />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] p-4 flex flex-col font-sans text-slate-800">
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm flex-1 flex flex-col">
        {/* Topbar Dash */}
        <div className="bg-[#042C53] px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded bg-[#185FA5] flex items-center justify-center text-xs font-medium text-white tracking-wider cursor-pointer"
              onClick={() => onNavigate("landing")}
            >
              INEI
            </div>
            <div>
              <h1 className="text-sm font-medium text-white leading-tight">
                Sistema de Clasificaciones Estadísticas
              </h1>
              <p className="text-[11px] text-[#85B7EB] mt-0.5">
                Modelo GSIM v2.0 · Estándar UNSD / OCDE / Eurostat
              </p>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-[#5DCAA5] text-[#085041]">
              GSIM
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-[#378ADD] text-white">
              SDMX 3.0
            </span>
            <button
              onClick={() => onNavigate("landing")}
              className="ml-2 text-white/70 hover:text-white transition-colors"
              title="Volver al Inicio"
            >
              <Home size={18} />
            </button>
          </div>
        </div>

        {/* Contenido principal Dash */}
        <div className="flex flex-1 min-h-[520px]">
          {/* Sidebar */}
          <div className="w-[200px] flex-shrink-0 border-r border-slate-200 py-3 bg-slate-50 flex flex-col">
            <div className="text-[10px] text-slate-400 px-4 pt-2 pb-1 font-medium tracking-wider uppercase">
              Principal
            </div>
            <SidebarItem
              icon={<Filter size={16} />}
              label="Familia de clasificaciones"
              active={currentView === "familia"}
              onClick={() => onNavigate("familia")}
            />
            <SidebarItem
              icon={<History size={16} />}
              label="Versiones e historial"
              active={currentView === "versiones"}
              onClick={() => onNavigate("versiones")}
            />
            <SidebarItem
              icon={<ListTree size={16} />}
              label="Categorías y jerarquía"
              active={currentView === "categorias"}
              onClick={() => onNavigate("categorias")}
            />

            <div className="h-[1px] bg-slate-200 my-2 mx-4"></div>

            <div className="text-[10px] text-slate-400 px-4 pt-2 pb-1 font-medium tracking-wider uppercase">
              Relaciones
            </div>
            <SidebarItem
              icon={<ArrowLeftRight size={16} />}
              label="Correspondencias"
              active={currentView === "correspondencias"}
              onClick={() => onNavigate("correspondencias")}
            />
            <SidebarItem
              icon={<Box size={16} />}
              label="Modelo GSIM"
              active={currentView === "modelo"}
              onClick={() => onNavigate("modelo")}
            />

            <div className="h-[1px] bg-slate-200 my-2 mx-4"></div>

            <div className="text-[10px] text-slate-400 px-4 pt-2 pb-1 font-medium tracking-wider uppercase">
              Acceso
            </div>
            <SidebarItem
              icon={<Download size={16} />}
              label="Exportar / API"
              active={currentView === "exportar"}
              onClick={() => onNavigate("exportar")}
            />
          </div>

          {/* Area de Panel */}
          <div className="flex-1 overflow-hidden flex flex-col relative">
            {renderPanel()}
          </div>
        </div>
      </div>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-2.5 text-xs cursor-pointer border-l-2 transition-all select-none
        ${
          active
            ? "bg-white text-[#185FA5] border-[#185FA5] font-medium"
            : "text-slate-500 border-transparent hover:bg-slate-100 hover:text-slate-800"
        }`}
    >
      <span className="flex-shrink-0 flex items-center justify-center">
        {icon}
      </span>
      {label}
    </div>
  );
}

// ------------------------------------------
// PANELES INDIVIDUALES
// ------------------------------------------

function PanelFamilia() {
  const [search, setSearch] = useState("");
  const [domain, setDomain] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const filtered = useMemo(() => {
    return familiesData.filter((f) => {
      const matchSearch = f.terms.includes(search.toLowerCase());
      const matchDomain = domain === "" || f.domain === domain;
      return matchSearch && matchDomain;
    });
  }, [search, domain]);

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-5 pt-4 pb-3 border-b border-slate-200 flex justify-between items-start flex-shrink-0">
        <div>
          <h2 className="text-sm font-medium text-slate-800">
            Familia de clasificaciones estadísticas
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Conjunto de series adoptadas por el INEI · haz clic en cada tarjeta
            para expandir
          </p>
        </div>
        <button className="text-[11px] px-3 py-1.5 bg-[#185FA5] hover:bg-[#0C447C] text-white rounded cursor-pointer transition-colors">
          Nueva familia ↗
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <div className="grid grid-cols-4 gap-2 mb-4">
          <div className="bg-slate-50 rounded-lg p-3">
            <div className="text-[10px] text-slate-500 mb-1">
              Familias activas
            </div>
            <div className="text-xl font-medium text-[#185FA5]">6</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3">
            <div className="text-[10px] text-slate-500 mb-1">
              Series totales
            </div>
            <div className="text-xl font-medium text-[#0F6E56]">14</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3">
            <div className="text-[10px] text-slate-500 mb-1">
              Versiones vigentes
            </div>
            <div className="text-xl font-medium text-[#854F0B]">9</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3">
            <div className="text-[10px] text-slate-500 mb-1">Categorías</div>
            <div className="text-xl font-medium text-[#534AB7]">3 847</div>
          </div>
        </div>

        <div className="flex gap-2 mb-4 items-center">
          <div className="flex-1 relative">
            <Search
              size={14}
              className="absolute left-3 top-2.5 text-slate-400"
            />
            <input
              type="text"
              placeholder="Buscar clasificación, código o descripción..."
              className="w-full text-xs py-1.5 pl-8 pr-3 border border-slate-200 rounded bg-white outline-none focus:border-blue-400"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="text-xs py-1.5 px-3 border border-slate-200 rounded bg-white outline-none"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
          >
            <option value="">Todos los dominios</option>
            <option value="economico">Económico</option>
            <option value="social">Social</option>
            <option value="territorial">Territorial</option>
          </select>
        </div>

        <div>
          {filtered.map((f) => {
            const isExpanded = expandedId === f.id;
            return (
              <div
                key={f.id}
                className="border border-slate-200 rounded-md mb-2 overflow-hidden bg-white"
              >
                <div
                  className="flex items-center gap-3 p-3 cursor-pointer hover:bg-slate-50 transition-colors select-none"
                  onClick={() => toggleExpand(f.id)}
                >
                  <span className="font-mono text-[11px] font-medium text-[#0C447C] bg-[#E6F1FB] px-2 py-0.5 rounded flex-shrink-0">
                    {f.code}
                  </span>
                  <div className="flex-1">
                    <div className="text-[13px] font-medium">{f.name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {f.meta}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {f.tags.map((t, i) => (
                      <span
                        key={i}
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full 
                        ${
                          t === "Económico"
                            ? "bg-[#E6F1FB] text-[#0C447C]"
                            : t === "Social"
                            ? "bg-[#FAEEDA] text-[#633806]"
                            : t === "Territorial"
                            ? "bg-[#EEEDFE] text-[#3C3489]"
                            : "bg-[#E1F5EE] text-[#085041]"
                        }`}
                      >
                        {t}
                      </span>
                    ))}
                    <span className="text-slate-400 ml-1">
                      {isExpanded ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-3 border-t border-slate-200 bg-slate-50">
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      {f.fields.map((field, i) => (
                        <div key={i}>
                          <p className="text-[10px] text-slate-500 mb-0.5">
                            {field[0]}
                          </p>
                          <p
                            className={`text-xs ${
                              field[1].includes("Rev. 4") ||
                              field[1].includes("Ver. 2.1") ||
                              field[1].includes("CNO 2015") ||
                              field[1].includes("CIE-11")
                                ? "font-medium text-[#185FA5]"
                                : ""
                            }`}
                          >
                            {field[1]}
                          </p>
                        </div>
                      ))}
                    </div>
                    {f.code === "CIIU" && (
                      <div className="flex gap-2 flex-wrap mt-3">
                        <button className="text-[11px] px-3 py-1 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50">
                          Ver historial de versiones →
                        </button>
                        <button className="text-[11px] px-3 py-1 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50">
                          Explorar jerarquía →
                        </button>
                        <button className="text-[11px] px-3 py-1 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50">
                          Tablas de correspondencia →
                        </button>
                      </div>
                    )}
                    {f.code === "CPC" && (
                      <div className="flex gap-2 flex-wrap mt-3">
                        <button className="text-[11px] px-3 py-1 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50">
                          Ver correspondencias →
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PanelVersiones() {
  const [activeVer, setActiveVer] = useState("rev4");
  const d = verData[activeVer];

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-5 pt-4 pb-3 border-b border-slate-200 flex justify-between items-start flex-shrink-0">
        <div>
          <h2 className="text-sm font-medium text-slate-800">
            Historial de versiones
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Serie CIIU · Selecciona una revisión en la línea de tiempo para ver
            sus detalles
          </p>
        </div>
        <select className="text-xs py-1 px-2 border border-slate-200 rounded bg-white outline-none">
          <option>CIIU</option>
          <option>CPC</option>
          <option>CNO</option>
        </select>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <div className="relative mb-6 px-3">
          <div className="absolute top-[13px] left-[30px] right-[30px] h-[2px] bg-slate-200"></div>
          <div className="flex justify-between relative z-10">
            {["rev1", "rev2", "rev3", "rev3_1", "rev4"].map((id) => (
              <div
                key={id}
                className="flex flex-col items-center cursor-pointer gap-1.5 flex-1"
                onClick={() => setActiveVer(id)}
              >
                <div
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                    activeVer === id
                      ? "bg-[#185FA5] border-[#185FA5]"
                      : "bg-white border-slate-300"
                  }`}
                ></div>
                <div
                  className={`text-[11px] text-center ${
                    activeVer === id ? "font-medium text-[#185FA5]" : ""
                  }`}
                >
                  {id.replace("rev", "Rev. ").replace("_", ".")}
                </div>
                <div
                  className={`text-[10px] ${
                    activeVer === id ? "text-[#185FA5]" : "text-slate-500"
                  }`}
                >
                  {verData[id].year} {activeVer === id ? "●" : ""}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="bg-slate-50 rounded-lg p-4 mb-3">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <h3 className="text-sm font-medium">{d.name}</h3>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  {d.desc}
                </p>
              </div>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap 
                ${
                  d.status === "Vigente en INEI"
                    ? "bg-[#E1F5EE] text-[#085041]"
                    : d.status === "Reemplazada"
                    ? "bg-[#FAECE7] text-[#712B13]"
                    : "bg-[#F1EFE8] text-[#444441]"
                }`}
              >
                {d.status}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 my-3">
              <div className="bg-white rounded border border-slate-100 p-2">
                <p className="text-[10px] text-slate-500">Publicación</p>
                <p className="text-sm font-medium">{d.year}</p>
              </div>
              <div className="bg-white rounded border border-slate-100 p-2">
                <p className="text-[10px] text-slate-500">Secciones</p>
                <p className="text-sm font-medium">{d.sec}</p>
              </div>
              <div className="bg-white rounded border border-slate-100 p-2">
                <p className="text-[10px] text-slate-500">Clases</p>
                <p className="text-sm font-medium">{d.cls}</p>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 mb-1 font-medium">
              Principales cambios
            </div>
            <div className="text-[11px] bg-white rounded border border-slate-100 p-2 leading-relaxed text-slate-500">
              {d.changes}
            </div>

            <div className="flex gap-2 mt-3 flex-wrap">
              <button className="text-[11px] px-3 py-1.5 bg-[#185FA5] text-white rounded cursor-pointer transition-colors">
                Comparar versiones ↗
              </button>
              <button className="text-[11px] px-3 py-1.5 bg-transparent border border-slate-300 text-slate-600 rounded cursor-pointer hover:bg-slate-100 transition-colors">
                Ver correspondencias →
              </button>
            </div>
          </div>

          <div className="mt-4">
            <div className="text-xs font-medium mb-2 text-slate-500">
              Atributos GSIM — Classification Version object
            </div>
            <div className="w-full border border-slate-200 rounded-md overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-3 py-2 font-medium">Atributo GSIM</th>
                    <th className="px-3 py-2 font-medium">Valor</th>
                    <th className="px-3 py-2 font-medium">Tipo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-mono text-[11px] text-[#534AB7]">
                      name
                    </td>
                    <td className="px-3 py-2">{d.name}</td>
                    <td className="px-3 py-2">
                      <span className="bg-[#F1EFE8] text-[#444441] text-[10px] px-2 py-0.5 rounded-full font-medium">
                        String
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-mono text-[11px] text-[#534AB7]">
                      versionNumber
                    </td>
                    <td className="px-3 py-2">
                      {d.year === "1958"
                        ? "1"
                        : d.year === "1968"
                        ? "2"
                        : d.year === "1989"
                        ? "3"
                        : d.year === "2002"
                        ? "3.1"
                        : "4"}
                    </td>
                    <td className="px-3 py-2">
                      <span className="bg-[#F1EFE8] text-[#444441] text-[10px] px-2 py-0.5 rounded-full font-medium">
                        Integer
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-mono text-[11px] text-[#534AB7]">
                      validFrom
                    </td>
                    <td className="px-3 py-2">{d.year}-01-01</td>
                    <td className="px-3 py-2">
                      <span className="bg-[#F1EFE8] text-[#444441] text-[10px] px-2 py-0.5 rounded-full font-medium">
                        Date
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-mono text-[11px] text-[#534AB7]">
                      isMaintainedBy
                    </td>
                    <td className="px-3 py-2">UNSD → INEI (Perú)</td>
                    <td className="px-3 py-2">
                      <span className="bg-[#F1EFE8] text-[#444441] text-[10px] px-2 py-0.5 rounded-full font-medium">
                        Agency
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PanelCategorias() {
  const [openDrawer, setOpenDrawer] = useState(null);

  const toggleDrawer = (id) => {
    setOpenDrawer((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-5 pt-4 pb-3 border-b border-slate-200 flex justify-between items-start flex-shrink-0">
        <div>
          <h2 className="text-sm font-medium text-slate-800">
            Categorías y jerarquía — CIIU Rev. 4
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Haz clic en una clase (4 dígitos) para ver su ficha completa con
            índice de términos
          </p>
        </div>
        <select className="text-xs py-1 px-2 border border-slate-200 rounded bg-white outline-none">
          <option>CIIU Rev. 4</option>
          <option>CIIU Rev. 3.1</option>
          <option>CNO 2015</option>
        </select>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <div className="flex gap-3 text-[11px] mb-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-[#185FA5]"></div>
            <span>Sección</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-[#0F6E56]"></div>
            <span>División</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-[#854F0B]"></div>
            <span>Grupo</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-[#534AB7]"></div>
            <span>Clase</span>
          </div>
        </div>

        <div className="mb-3">
          <input
            type="text"
            placeholder="Buscar código, descripción o sinónimo..."
            className="w-full text-xs py-1.5 px-3 border border-slate-200 rounded bg-white outline-none focus:border-blue-400"
          />
        </div>

        <div className="text-xs">
          {/* Seccion A */}
          <div className="flex items-start gap-2 py-1.5 border-b border-slate-100 hover:bg-slate-50">
            <div className="w-2 h-2 rounded-full bg-[#185FA5] mt-1 flex-shrink-0"></div>
            <div className="flex-1">
              <div className="font-medium leading-tight">
                A — Agricultura, ganadería, silvicultura y pesca
              </div>
              <div className="flex gap-1.5 items-center mt-0.5">
                <span className="bg-[#F1EFE8] text-[#444441] px-2 py-0.5 rounded-full text-[10px] font-medium">
                  Sección
                </span>
                <span className="text-[10px] text-slate-500">
                  Divisiones 01–03
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 py-1.5 pl-4 border-b border-slate-100 hover:bg-slate-50">
            <div className="w-2 h-2 rounded-full bg-[#0F6E56] mt-1 flex-shrink-0"></div>
            <div className="flex-1">
              <div className="leading-tight">
                01 — Agricultura, ganadería y caza
              </div>
              <div className="mt-0.5">
                <span className="bg-[#F1EFE8] text-[#444441] px-2 py-0.5 rounded-full text-[10px] font-medium">
                  División
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 py-1.5 pl-8 border-b border-slate-100 hover:bg-slate-50">
            <div className="w-2 h-2 rounded-full bg-[#854F0B] mt-1 flex-shrink-0"></div>
            <div className="flex-1">
              <div className="leading-tight">011 — Cultivos no perennes</div>
              <div className="mt-0.5">
                <span className="bg-[#F1EFE8] text-[#444441] px-2 py-0.5 rounded-full text-[10px] font-medium">
                  Grupo
                </span>
              </div>
            </div>
          </div>

          <div
            className="flex items-start gap-2 py-1.5 pl-12 border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
            onClick={() => toggleDrawer("0111")}
          >
            <div className="w-2 h-2 rounded-full bg-[#534AB7] mt-1 flex-shrink-0"></div>
            <div className="flex-1">
              <div className="leading-tight">
                0111 — Cultivo de cereales, legumbres y semillas oleaginosas
              </div>
              <div className="mt-0.5">
                <span className="bg-[#E1F5EE] text-[#085041] px-2 py-0.5 rounded-full text-[10px] font-medium">
                  Clase · ver ficha →
                </span>
              </div>
            </div>
          </div>

          {openDrawer === "0111" && (
            <div className="bg-slate-50 border border-slate-200 rounded p-3 my-2 ml-12">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-[11px] font-medium text-[#0C447C] bg-[#E6F1FB] px-2 py-0.5 rounded">
                  0111
                </span>
                <span className="text-[13px] font-medium leading-tight">
                  Cultivo de cereales, legumbres y semillas oleaginosas
                </span>
              </div>
              <div className="flex gap-2 py-1 border-b border-slate-200">
                <span className="text-[11px] text-slate-500 w-[130px] flex-shrink-0">
                  Nivel
                </span>
                <span className="text-[11px]">Clase (4 dígitos)</span>
              </div>
              <div className="flex gap-2 py-1 border-b border-slate-200">
                <span className="text-[11px] text-slate-500 w-[130px] flex-shrink-0">
                  Sección/Div/Gru
                </span>
                <span className="text-[11px]">A / 01 / 011</span>
              </div>
              <div className="flex gap-2 py-1 border-b border-slate-200">
                <span className="text-[11px] text-slate-500 w-[130px] flex-shrink-0">
                  Términos índice
                </span>
                <span className="text-[11px]">
                  trigo, cebada, maíz, soja, girasol, avena, sorgo, quinua,
                  kiwicha, cañihua
                </span>
              </div>
              <div className="flex gap-2 py-1 border-b border-slate-200">
                <span className="text-[11px] text-slate-500 w-[130px] flex-shrink-0">
                  Equiv Rev. 3.1
                </span>
                <span className="text-[11px]">
                  011 — Cultivo de granos (parcial 1:N)
                </span>
              </div>
              <div className="flex gap-2 py-1">
                <span className="text-[11px] text-slate-500 w-[130px] flex-shrink-0">
                  Notas inclusión
                </span>
                <span className="text-[11px]">
                  Incluye producción de semillas para siembra. Excluye algodón
                  (0116).
                </span>
              </div>
            </div>
          )}

          {/* Seccion C */}
          <div className="flex items-start gap-2 py-1.5 border-b border-slate-100 hover:bg-slate-50 mt-2">
            <div className="w-2 h-2 rounded-full bg-[#185FA5] mt-1 flex-shrink-0"></div>
            <div className="flex-1">
              <div className="font-medium leading-tight">
                C — Industrias manufactureras
              </div>
              <div className="flex gap-1.5 items-center mt-0.5">
                <span className="bg-[#F1EFE8] text-[#444441] px-2 py-0.5 rounded-full text-[10px] font-medium">
                  Sección
                </span>
                <span className="text-[10px] text-slate-500">
                  Divisiones 10–33
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 py-1.5 pl-4 border-b border-slate-100 hover:bg-slate-50">
            <div className="w-2 h-2 rounded-full bg-[#0F6E56] mt-1 flex-shrink-0"></div>
            <div className="flex-1">
              <div className="leading-tight">
                10 — Elaboración de productos alimenticios
              </div>
              <div className="mt-0.5">
                <span className="bg-[#F1EFE8] text-[#444441] px-2 py-0.5 rounded-full text-[10px] font-medium">
                  División
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 py-1.5 pl-8 border-b border-slate-100 hover:bg-slate-50">
            <div className="w-2 h-2 rounded-full bg-[#854F0B] mt-1 flex-shrink-0"></div>
            <div className="flex-1">
              <div className="leading-tight">
                101 — Procesamiento y conservación de carne
              </div>
              <div className="mt-0.5">
                <span className="bg-[#F1EFE8] text-[#444441] px-2 py-0.5 rounded-full text-[10px] font-medium">
                  Grupo
                </span>
              </div>
            </div>
          </div>

          <div
            className="flex items-start gap-2 py-1.5 pl-12 border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
            onClick={() => toggleDrawer("1010")}
          >
            <div className="w-2 h-2 rounded-full bg-[#534AB7] mt-1 flex-shrink-0"></div>
            <div className="flex-1">
              <div className="leading-tight">
                1010 — Elaboración y conservación de carne y productos cárnicos
              </div>
              <div className="mt-0.5">
                <span className="bg-[#E1F5EE] text-[#085041] px-2 py-0.5 rounded-full text-[10px] font-medium">
                  Clase · ver ficha →
                </span>
              </div>
            </div>
          </div>

          {openDrawer === "1010" && (
            <div className="bg-slate-50 border border-slate-200 rounded p-3 my-2 ml-12">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-[11px] font-medium text-[#0C447C] bg-[#E6F1FB] px-2 py-0.5 rounded">
                  1010
                </span>
                <span className="text-[13px] font-medium leading-tight">
                  Elaboración y conservación de carne
                </span>
              </div>
              <div className="flex gap-2 py-1 border-b border-slate-200">
                <span className="text-[11px] text-slate-500 w-[130px] flex-shrink-0">
                  Nivel
                </span>
                <span className="text-[11px]">Clase (4 dígitos)</span>
              </div>
              <div className="flex gap-2 py-1 border-b border-slate-200">
                <span className="text-[11px] text-slate-500 w-[130px] flex-shrink-0">
                  Sección/Div/Gru
                </span>
                <span className="text-[11px]">C / 10 / 101</span>
              </div>
              <div className="flex gap-2 py-1 border-b border-slate-200">
                <span className="text-[11px] text-slate-500 w-[130px] flex-shrink-0">
                  Términos índice
                </span>
                <span className="text-[11px]">
                  matadero, frigorífico, embutidos, jamón, salchicha, chorizo,
                  menudencias
                </span>
              </div>
              <div className="flex gap-2 py-1">
                <span className="text-[11px] text-slate-500 w-[130px] flex-shrink-0">
                  Equiv Rev. 3.1
                </span>
                <span className="text-[11px]">
                  151 — Producción, proceso y conservación de carne (1:1)
                </span>
              </div>
            </div>
          )}

          {/* Seccion J */}
          <div className="flex items-start gap-2 py-1.5 border-b border-slate-100 hover:bg-slate-50 mt-2">
            <div className="w-2 h-2 rounded-full bg-[#185FA5] mt-1 flex-shrink-0"></div>
            <div className="flex-1">
              <div className="font-medium leading-tight">
                J — Información y comunicaciones
              </div>
              <div className="flex gap-1.5 items-center mt-0.5">
                <span className="bg-[#E6F1FB] text-[#0C447C] px-2 py-0.5 rounded-full text-[10px] font-medium">
                  Nuevo en Rev. 4
                </span>
                <span className="text-[10px] text-slate-500">
                  Divisiones 58–63
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PanelCorrespondencias() {
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-5 pt-4 pb-3 border-b border-slate-200 flex justify-between items-start flex-shrink-0">
        <div>
          <h2 className="text-sm font-medium text-slate-800">
            Tablas de correspondencia
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Mapeo entre versiones y entre clasificaciones nacionales e
            internacionales
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <p className="text-[11px] text-slate-500 mb-1">
              Clasificación origen
            </p>
            <select className="w-full text-xs py-1.5 px-2 border border-slate-200 rounded bg-white outline-none">
              <option>CIIU Rev. 3.1</option>
              <option>CIIU Rev. 4</option>
              <option>CNO 2005</option>
            </select>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 mb-1">
              Clasificación destino
            </p>
            <select className="w-full text-xs py-1.5 px-2 border border-slate-200 rounded bg-white outline-none">
              <option>CIIU Rev. 4</option>
              <option>NACE Rev. 2 (Eurostat)</option>
              <option>NAICS 2022 (EE.UU.)</option>
            </select>
          </div>
        </div>

        <div className="flex gap-4 text-[11px] mb-3 items-center">
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#0F6E56]"></div>1:1
            Equivalencia exacta
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#854F0B]"></div>1:N Parcial
            / ampliado
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#888780]"></div>Sin
            correspondencia
          </span>
        </div>

        <div className="border border-slate-200 rounded-md overflow-x-auto">
          <table className="w-full text-[11px] text-left table-fixed">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-2 py-2 font-medium w-[60px]">Cód. 3.1</th>
                <th className="px-2 py-2 font-medium w-[130px]">
                  Descripción Rev. 3.1
                </th>
                <th className="px-2 py-2 font-medium w-[60px]">Cód. Rev. 4</th>
                <th className="px-2 py-2 font-medium w-[130px]">
                  Descripción Rev. 4
                </th>
                <th className="px-2 py-2 font-medium w-[50px]">Tipo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50">
                <td className="px-2 py-2 font-mono">011</td>
                <td className="px-2 py-2">Cultivo de granos</td>
                <td className="px-2 py-2 font-mono">0111</td>
                <td className="px-2 py-2">Cultivo de cereales, legumbres...</td>
                <td className="px-2 py-2 text-[#854F0B]">1:N</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-2 py-2 font-mono">011</td>
                <td className="px-2 py-2">Cultivo de granos</td>
                <td className="px-2 py-2 font-mono">0112</td>
                <td className="px-2 py-2">Cultivo de arroz</td>
                <td className="px-2 py-2 text-[#854F0B]">1:N</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-2 py-2 font-mono">642</td>
                <td className="px-2 py-2">Telecomunicaciones</td>
                <td className="px-2 py-2 font-mono">611</td>
                <td className="px-2 py-2">Telecomunicaciones por cable</td>
                <td className="px-2 py-2 text-[#854F0B]">1:N</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-2 py-2 font-mono">642</td>
                <td className="px-2 py-2">Telecomunicaciones</td>
                <td className="px-2 py-2 font-mono">612</td>
                <td className="px-2 py-2">Telecomunicaciones inalámbricas</td>
                <td className="px-2 py-2 text-[#854F0B]">1:N</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-2 py-2 font-mono">151</td>
                <td className="px-2 py-2">Producción y cons... carne</td>
                <td className="px-2 py-2 font-mono">1010</td>
                <td className="px-2 py-2">Elaboración y cons... carne</td>
                <td className="px-2 py-2 font-medium text-[#0F6E56]">1:1</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-2 py-2 font-mono">7414</td>
                <td className="px-2 py-2">Consultoría empresarial</td>
                <td className="px-2 py-2 font-mono">7020</td>
                <td className="px-2 py-2">Consultoría de gestión empres.</td>
                <td className="px-2 py-2 font-medium text-[#0F6E56]">1:1</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-2 py-2 text-slate-400">––</td>
                <td className="px-2 py-2 text-slate-400">No existía</td>
                <td className="px-2 py-2 font-mono">6201</td>
                <td className="px-2 py-2">Activ. de programación informát.</td>
                <td className="px-2 py-2 text-[#888780]">N/A</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="flex gap-2 mt-3 flex-wrap">
          <button className="text-[11px] px-3 py-1.5 bg-[#185FA5] text-white rounded cursor-pointer transition-colors">
            Expandir tabla ↗
          </button>
          <button className="text-[11px] px-3 py-1.5 bg-transparent border border-slate-300 text-slate-600 rounded cursor-pointer hover:bg-slate-100 transition-colors">
            Descargar CSV
          </button>
          <button className="text-[11px] px-3 py-1.5 bg-transparent border border-slate-300 text-slate-600 rounded cursor-pointer hover:bg-slate-100 transition-colors">
            Descargar SDMX-ML
          </button>
        </div>
      </div>
    </div>
  );
}

function PanelModelo() {
  const [selected, setSelected] = useState("fam");
  const d = gsimData[selected];

  const objColors = {
    fam: "bg-[#E6F1FB] text-[#0C447C]",
    ser: "bg-[#E1F5EE] text-[#085041]",
    ver: "bg-[#FAEEDA] text-[#633806]",
    itm: "bg-[#EEEDFE] text-[#3C3489]",
    lvl: "bg-[#F1EFE8] text-[#444441]",
    cor: "bg-[#FAECE7] text-[#712B13]",
    idx: "bg-[#E1F5EE] text-[#085041]",
    map: "bg-[#E6F1FB] text-[#0C447C]",
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-5 pt-4 pb-3 border-b border-slate-200 flex justify-between items-start flex-shrink-0">
        <div>
          <h2 className="text-sm font-medium text-slate-800">
            Objetos del modelo GSIM
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Haz clic en cada objeto para ver su descripción completa y
            relaciones
          </p>
        </div>
        <button className="text-[11px] px-3 py-1.5 bg-transparent border border-slate-300 text-slate-600 rounded cursor-pointer hover:bg-slate-100 transition-colors">
          Ver diagrama ↗
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <div className="grid grid-cols-2 gap-2 mb-3">
          {Object.keys(gsimData).map((key) => {
            const data = gsimData[key];
            const isSelected = selected === key;
            return (
              <div
                key={key}
                onClick={() => setSelected(key)}
                className={`border rounded-md p-2.5 cursor-pointer transition-colors
                  ${
                    isSelected
                      ? "border-[#378ADD] bg-[#E6F1FB]"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
              >
                <div className="text-xs font-medium mb-1.5 flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${objColors[key]}`}
                  >
                    {data.title.split("—")[0].trim()}
                  </span>
                  {data.title.split("—")[1].trim()}
                </div>
                {data.rows.slice(1, 4).map((r, i) => (
                  <div
                    key={i}
                    className="text-[11px] text-slate-500 flex gap-1.5 mb-0.5"
                  >
                    <span className="font-mono text-[10px] text-[#534AB7] min-w-[72px] flex-shrink-0">
                      {r[0]}
                    </span>
                    <span className="truncate">{r[1]}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        <div className="border border-[#85B7EB] rounded-md p-3 bg-[#E6F1FB]">
          <div className="text-[13px] font-medium text-[#0C447C] mb-2">
            {d.title}
          </div>
          {d.rows.map((r, i) => (
            <div
              key={i}
              className={`flex gap-2 py-1 text-[11px] ${
                i < d.rows.length - 1 ? "border-b border-[#85B7EB]/30" : ""
              }`}
            >
              <span className="text-[#185FA5] min-w-[120px] flex-shrink-0 font-medium">
                {r[0]}
              </span>
              <span className="text-[#0C447C]">{r[1]}</span>
            </div>
          ))}
        </div>

        <div className="mt-3 bg-slate-50 rounded-md p-3 text-[11px] text-slate-500 leading-relaxed">
          <span className="font-medium text-slate-800">
            Interoperabilidad GSIM → SDMX → GSBPM
          </span>
          <br />
          El modelo GSIM es el marco conceptual neutro. SDMX provee el protocolo
          de intercambio (XML/JSON). GSBPM organiza los procesos. Los objetos
          GSIM se mapean a{" "}
          <span className="font-mono text-[10px] bg-slate-200 px-1 rounded">
            Codelist
          </span>{" "}
          y{" "}
          <span className="font-mono text-[10px] bg-slate-200 px-1 rounded">
            ConceptScheme
          </span>{" "}
          de SDMX, permitiendo interoperabilidad con Eurostat, OCDE y bancos
          multilaterales.
        </div>
      </div>
    </div>
  );
}

function PanelExportar() {
  const [fmt, setFmt] = useState("sdmx");

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-5 pt-4 pb-3 border-b border-slate-200 flex justify-between items-start flex-shrink-0">
        <div>
          <h2 className="text-sm font-medium text-slate-800">
            Exportación estructurada y acceso API
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Formatos compatibles con SDMX 2.1 / 3.0 · JSON-LD · CSV · XML
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <div className="text-[11px] font-medium text-slate-500 mb-1.5">
          Selecciona formato de exportación
        </div>
        <div className="flex gap-1.5 flex-wrap mb-3">
          {["sdmx", "json", "csv", "jsonld", "rdf"].map((f) => (
            <button
              key={f}
              onClick={() => setFmt(f)}
              className={`text-[11px] px-3 py-1.5 rounded-md border transition-colors
                ${
                  fmt === f
                    ? "bg-[#185FA5] text-white border-[#185FA5]"
                    : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                }`}
            >
              {f === "sdmx"
                ? "SDMX-ML (XML)"
                : f === "json"
                ? "SDMX-JSON"
                : f === "csv"
                ? "CSV estructurado"
                : f === "jsonld"
                ? "JSON-LD"
                : "RDF / Turtle"}
            </button>
          ))}
        </div>

        {fmt === "sdmx" && (
          <div>
            <div className="text-[11px] text-slate-500 mb-1.5 font-medium">
              CIIU Rev. 4 — Clase 0111 · SDMX-ML 2.1
            </div>
            <pre className="bg-slate-50 border border-slate-200 rounded-md p-3 font-mono text-[11px] text-slate-800 overflow-x-auto leading-relaxed whitespace-pre-wrap">
              <span className="text-[#888780] italic">
                &lt;!-- SDMX 2.1 · INEI · Classification Version --&gt;
              </span>
              {"\n"}
              <span className="text-[#185FA5]">&lt;mes:Structure</span>{" "}
              <span className="text-[#0F6E56]">xmlns:mes</span>=
              <span className="text-[#993C1D]">
                "http://www.sdmx.org/resources/sdmxml/schemas/v2_1/message"
              </span>
              <span className="text-[#185FA5]">&gt;</span>
              {"\n"}
              {"  "}
              <span className="text-[#185FA5]">&lt;str:Codelist</span>{" "}
              <span className="text-[#0F6E56]">id</span>=
              <span className="text-[#993C1D]">"CL_CIIU_REV4"</span>{" "}
              <span className="text-[#0F6E56]">agencyID</span>=
              <span className="text-[#993C1D]">"INEI.PE"</span>{" "}
              <span className="text-[#0F6E56]">version</span>=
              <span className="text-[#993C1D]">"4.0"</span>{" "}
              <span className="text-[#0F6E56]">validFrom</span>=
              <span className="text-[#993C1D]">"2008-01-01"</span>
              <span className="text-[#185FA5]">&gt;</span>
              {"\n"}
              {"    "}
              <span className="text-[#185FA5]">&lt;com:Name</span>{" "}
              <span className="text-[#0F6E56]">xml:lang</span>=
              <span className="text-[#993C1D]">"es"</span>
              <span className="text-[#185FA5]">&gt;</span>CIIU Revisión 4
              <span className="text-[#185FA5]">&lt;/com:Name&gt;</span>
              {"\n"}
              {"    "}
              <span className="text-[#185FA5]">&lt;com:Name</span>{" "}
              <span className="text-[#0F6E56]">xml:lang</span>=
              <span className="text-[#993C1D]">"en"</span>
              <span className="text-[#185FA5]">&gt;</span>ISIC Revision 4
              <span className="text-[#185FA5]">&lt;/com:Name&gt;</span>
              {"\n"}
              {"    "}
              <span className="text-[#185FA5]">&lt;str:Code</span>{" "}
              <span className="text-[#0F6E56]">id</span>=
              <span className="text-[#993C1D]">"0111"</span>
              <span className="text-[#185FA5]">&gt;</span>
              {"\n"}
              {"      "}
              <span className="text-[#185FA5]">&lt;com:Name</span>{" "}
              <span className="text-[#0F6E56]">xml:lang</span>=
              <span className="text-[#993C1D]">"es"</span>
              <span className="text-[#185FA5]">&gt;</span>Cultivo de cereales,
              legumbres y semillas oleaginosas
              <span className="text-[#185FA5]">&lt;/com:Name&gt;</span>
              {"\n"}
              {"      "}
              <span className="text-[#185FA5]">
                &lt;str:Parent&gt;&lt;Ref
              </span>{" "}
              <span className="text-[#0F6E56]">id</span>=
              <span className="text-[#993C1D]">"011"</span>
              <span className="text-[#185FA5]">/&gt;&lt;/str:Parent&gt;</span>
              {"\n"}
              {"    "}
              <span className="text-[#185FA5]">&lt;/str:Code&gt;</span>
              {"\n"}
              {"  "}
              <span className="text-[#185FA5]">&lt;/str:Codelist&gt;</span>
              {"\n"}
              <span className="text-[#185FA5]">&lt;/mes:Structure&gt;</span>
            </pre>
          </div>
        )}

        {fmt === "json" && (
          <div>
            <div className="text-[11px] text-slate-500 mb-1.5 font-medium">
              CIIU Rev. 4 — Clase 0111 · SDMX-JSON 3.0
            </div>
            <pre className="bg-slate-50 border border-slate-200 rounded-md p-3 font-mono text-[11px] text-slate-800 overflow-x-auto leading-relaxed whitespace-pre-wrap">
              {`{
  "meta": { "id": "CL_CIIU_REV4", "agencyID": "INEI.PE", "version": "4.0" },
  "data": {
    "codelists": [{
      "id": "CL_CIIU_REV4",
      "name": { "es": "CIIU Revisión 4", "en": "ISIC Revision 4" },
      "codes": [{
        "id": "0111",
        "name": { "es": "Cultivo de cereales, legumbres y semillas oleaginosas" },
        "parent": "011"
      }]
    }]
  }
}`}
            </pre>
          </div>
        )}

        {fmt === "csv" && (
          <div>
            <div className="text-[11px] text-slate-500 mb-1.5 font-medium">
              CIIU Rev. 4 · CSV estructurado (encabezados GSIM)
            </div>
            <pre className="bg-slate-50 border border-slate-200 rounded-md p-3 font-mono text-[11px] text-slate-800 overflow-x-auto leading-relaxed whitespace-pre-wrap">
              {`classification_id,version,level,code,parent_code,label_es,label_en,valid_from
CL_CIIU_REV4,4,1,A,,Agricultura ganadería silvicultura y pesca,Agriculture...,2008-01-01
CL_CIIU_REV4,4,2,01,A,Agricultura ganadería y caza,Crop and animal...,2008-01-01
CL_CIIU_REV4,4,3,011,01,Cultivos no perennes,Growing of non-perennial crops,2008-01-01
CL_CIIU_REV4,4,4,0111,011,Cultivo de cereales legumbres...,Growing of cereals...,2008-01-01`}
            </pre>
          </div>
        )}

        {fmt === "jsonld" && (
          <div>
            <div className="text-[11px] text-slate-500 mb-1.5 font-medium">
              Clase 0111 · JSON-LD (Linked Data)
            </div>
            <pre className="bg-slate-50 border border-slate-200 rounded-md p-3 font-mono text-[11px] text-slate-800 overflow-x-auto leading-relaxed whitespace-pre-wrap">
              {`{
  "@context": "https://schema.org/",
  "@type": "DefinedTerm",
  "@id": "https://clasificaciones.inei.gob.pe/ciiu/4/0111",
  "termCode": "0111",
  "name": "Cultivo de cereales, legumbres y semillas oleaginosas",
  "inDefinedTermSet": "CIIU Rev. 4",
  "inLanguage": "es"
}`}
            </pre>
          </div>
        )}

        {fmt === "rdf" && (
          <div>
            <div className="text-[11px] text-slate-500 mb-1.5 font-medium">
              Clase 0111 · RDF / Turtle
            </div>
            <pre className="bg-slate-50 border border-slate-200 rounded-md p-3 font-mono text-[11px] text-slate-800 overflow-x-auto leading-relaxed whitespace-pre-wrap">
              {`@prefix skos: <http://www.w3.org/2004/02/skos/core#> .
@prefix inei: <https://clasificaciones.inei.gob.pe/ns#> .

inei:CIIU_REV4_0111
  a skos:Concept ;
  skos:notation "0111" ;
  skos:prefLabel "Cultivo de cereales, legumbres y semillas oleaginosas"@es ;
  skos:prefLabel "Growing of cereals, leguminous crops and oil seeds"@en ;
  skos:broader inei:CIIU_REV4_011 ;
  skos:inScheme inei:CIIU_REV4 .`}
            </pre>
          </div>
        )}

        <div className="mt-4">
          <div className="text-[11px] font-medium text-slate-500 mb-1.5">
            Endpoint REST — SDMX 3.0 compatible
          </div>
          <pre className="bg-slate-50 border border-slate-200 rounded-md p-3 font-mono text-[11px] text-slate-500 overflow-x-auto leading-loose whitespace-pre-wrap">
            <span className="text-[#888780] italic">
              # Obtener versión de clasificación
            </span>
            {"\n"}
            <span className="text-[#185FA5]">GET</span>{" "}
            /api/v1/classifications/CIIU/versions/4{"\n\n"}
            <span className="text-[#888780] italic">
              # Obtener item específico
            </span>
            {"\n"}
            <span className="text-[#185FA5]">GET</span>{" "}
            /api/v1/classifications/CIIU/4/items/0111{"\n\n"}
            <span className="text-[#888780] italic">
              # Tabla de correspondencia
            </span>
            {"\n"}
            <span className="text-[#185FA5]">GET</span>{" "}
            /api/v1/correspondences?from=CIIU_3.1&to=CIIU_4{"\n\n"}
            <span className="text-[#888780] italic">
              # Búsqueda por texto del índice
            </span>
            {"\n"}
            <span className="text-[#185FA5]">GET</span>{" "}
            /api/v1/search?q=quinua&lang=es{"\n\n"}
            <span className="text-[#888780] italic">
              # Accept header para SDMX-JSON 3.0
            </span>
            {"\n"}
            Accept: application/vnd.sdmx.structure+json;version=3.0
          </pre>
        </div>

        <div className="bg-[#E6F1FB] border-l-4 border-[#0C447C] rounded-r-md p-3 mt-4 text-[11px] text-[#0C447C] leading-relaxed">
          <div className="font-medium mb-1">Acceso abierto · Open Data</div>
          Sistema garantiza acceso público y sin restricciones a todas las
          clasificaciones, en conformidad con los Principios Fundamentales de
          Estadísticas Oficiales (UNSD) y recomendaciones de datos abiertos de
          la OCDE. Documentación disponible en español e inglés.
        </div>
      </div>
    </div>
  );
}
