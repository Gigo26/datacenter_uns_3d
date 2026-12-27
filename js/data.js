// Catálogo técnico oficial del Centro de Datos UNS (Planos P-01, P-02, P-03)

export const BUILDING_DIMS = {
  width: 15.0,
  depth: 12.0,
  wallHeight: 3.2,
  wallCutHeight: 1.2,
  extWallThick: 0.20,
  intWallThick: 0.15,
  raisedFloorHeight: 0.50,
  patioWidth: 6.0,
};

export const ZONES = [
  {
    id: 'whitespace',
    name: 'Sala Blanca / White Space',
    area: '60.0 m² (10.00 m × 6.00 m)',
    level: 'Nivel 3 — Área Crítica (Biometría + RFID)',
    badgeColor: '#1d4ed8',
    xMin: -7.5, xMax: 2.5, zMin: -6.0, zMax: 0.0,
    labelY: 3.05,
    desc: 'Piso técnico elevado de 0.50 m con baldosas antiestáticas 60×60 cm y plenum inferior. Aloja 10 racks 42U (A1–A5, B1–B5), 3 unidades InRow DX N+1, pasillo frío confinado (1.20 m), extinción NFPA 2001 y detección VESDA.'
  },
  {
    id: 'electrical',
    name: 'Cuarto Eléctrico (2N)',
    area: '30.0 m² (5.00 m × 6.00 m)',
    level: 'Nivel 2 — Zona Técnica Restringida (RFID + 2FA)',
    badgeColor: '#d97706',
    xMin: 2.5, xMax: 7.5, zMin: -6.0, zMax: 0.0,
    labelY: 1.25,
    desc: 'Piso epóxico industrial con franja de seguridad. Aloja 2 UPS On-Line 20 kVA (Rama A y Rama B, 30 min autonomía), tableros de distribución 2N, ATS (< 15 s) y transformador de aislamiento.'
  },
  {
    id: 'corridor',
    name: 'Pasillo Técnico y Mantrap',
    area: '17.0 m² (1.00 m ancho + esclusa)',
    level: 'Nivel 1 — Área Operativa y Control de Acceso',
    badgeColor: '#059669',
    xMin: -7.5, xMax: 7.5, zMin: 0.0, zMax: 1.0,
    labelY: 1.25,
    desc: 'Circulación interna de 1.00 m de ancho que articula la ruta de carga pesada hacia la puerta doble (1.80 × 2.30 m) de la Sala Blanca y la esclusa Mantrap de doble puerta de vidrio templado con control biométrico.'
  },
  {
    id: 'staging',
    name: 'Staging Area',
    area: '20.0 m² (4.00 m × 5.00 m)',
    level: 'Nivel 1 — Área Operativa (Acceso Carga)',
    badgeColor: '#059669',
    xMin: -7.5, xMax: -3.5, zMin: 1.0, zMax: 6.0,
    labelY: 1.25,
    desc: 'Área de desembarque, desembalaje, pre-configuración de racks y almacén temporal de repuestos. Conectada al exterior mediante puerta doble de carga pesada (1.80 × 2.30 m).'
  },
  {
    id: 'noc',
    name: 'Sala NOC / SOC',
    area: '18.0 m² (3.60 m × 5.00 m)',
    level: 'Nivel 1 — Operación 24/7',
    badgeColor: '#059669',
    xMin: -3.5, xMax: 0.1, zMin: 1.0, zMax: 6.0,
    labelY: 1.25,
    desc: 'Centro de Operaciones de Red y Seguridad 24/7. Estaciones VLAN 10 Admin, Videowall Zabbix 7.0.32 LTS + SIEM Wazuh, control CCTV y ventanal de vidrio templado hacia el pasillo técnico.'
  },
  {
    id: 'er',
    name: 'Cuarto ER',
    area: '15.0 m² (3.00 m × 5.00 m)',
    level: 'Nivel 2 — Zona Técnica Restringida (RFID + 2FA)',
    badgeColor: '#d97706',
    xMin: 0.1, xMax: 3.1, zMin: 1.0, zMax: 6.0,
    labelY: 1.25,
    desc: 'Sala de ingreso de acometidas ISP 1 y 2 redundantes, troncal de fibra óptica del campus UNS, ODFs y demarcación de enlaces externos.'
  },
  {
    id: 'mechanical',
    name: 'Cuarto Mecánico',
    area: '20.0 m² (4.00 m × 5.00 m)',
    level: 'Nivel 2 — Zona Técnica Restringida (RFID + 2FA)',
    badgeColor: '#d97706',
    xMin: 3.1, xMax: 7.5, zMin: 1.0, zMax: 6.0,
    labelY: 1.25,
    desc: 'Paso de tuberías frigoríficas InRow DX (N+1), banco de cilindros de agente limpio NFPA 2001, panel central VESDA y puerta técnica hacia el patio exterior.'
  },
  {
    id: 'patio',
    name: 'Patio Técnico Exterior',
    area: '72.0 m² (6.00 m × 12.00 m)',
    level: 'Nivel 1 — Perímetro Cercado + CCTV',
    badgeColor: '#475569',
    xMin: 7.5, xMax: 13.5, zMin: -6.0, zMax: 6.0,
    labelY: 1.25,
    desc: 'Losa de concreto exterior con plataformas para Grupo Electrógeno de 50 kVA y 3× condensadoras InRow DX (recubrimiento Gold Fin C5-M), patio de maniobras y cerco perimetral con cámaras CCTV.'
  }
];

export const CAM_PRESETS = {
  general:    { pos: [17.5, 14.5, 19.0], target: [1.5, 0.9, 0.0] },
  top:        { pos: [1.5, 25.0, 0.01],  target: [1.5, 0.0, 0.0] },
  whitespace: { pos: [-5.8, 2.35, -2.95], target: [-1.5, 1.55, -3.05] }, // Enfoque cercano al pasillo de racks y LEDs
  electrical: { pos: [5.0, 4.6, 2.8],    target: [5.0, 0.9, -3.5] },
  noc:        { pos: [1.8, 3.6, 4.0],    target: [-2.4, 1.1, 3.5] },
  exterior:   { pos: [17.8, 6.2, 7.5],   target: [10.4, 0.8, 0.0] },
};

// Catálogo exacto de los 10 Racks 42U según P-02 y P-03 (base Y = 0.50 m)
export const RACK_LAYOUT = [
  // FILA A (Z = -4.20, frente mirando hacia +Z)
  {
    id: 'A1', row: 'A', x: -4.06, z: -4.20, rotY: 0,
    role: 'Núcleo Red MDA', uUsed: 13, powerW: 720,
    equipment: [
      { name: 'Patch Panels OM4 & Cat6A', u: 4, startU: 37, type: 'patch' },
      { name: 'Firewall Perimetral + IPS', u: 4, startU: 32, type: 'firewall' },
      { name: 'Router R1 & Router R2 HSRP', u: 2, startU: 29, type: 'router' },
      { name: '2× Cisco Catalyst 9300-48P', u: 3, startU: 25, type: 'switch' },
    ]
  },
  // Hueco InRow-1 (0.30 m) en X = -3.59, Z = -4.20
  {
    id: 'A2', row: 'A', x: -3.12, z: -4.20, rotY: 0,
    role: 'SIIGAA & Bases de Datos', uUsed: 8, powerW: 2232,
    equipment: [
      { name: 'HPE ProLiant DL380 Gen11 SIIGAA-1', u: 2, startU: 30, type: 'hpe2u' },
      { name: 'HPE ProLiant DL380 Gen11 SIIGAA-2', u: 2, startU: 27, type: 'hpe2u' },
      { name: 'Dell PowerEdge R750 BD-1', u: 2, startU: 23, type: 'dell2u' },
      { name: 'Dell PowerEdge R750 BD-2', u: 2, startU: 20, type: 'dell2u' },
    ]
  },
  {
    id: 'A3', row: 'A', x: -2.50, z: -4.20, rotY: 0,
    role: 'Servicios Web & Repositorio', uUsed: 3, powerW: 1152,
    equipment: [
      { name: 'HPE ProLiant DL360 Gen11 Web/Correo-1', u: 1, startU: 31, type: 'hpe1u' },
      { name: 'HPE ProLiant DL360 Gen11 Web/Correo-2', u: 1, startU: 29, type: 'hpe1u' },
      { name: 'Dell PowerEdge R650 Repositorio', u: 1, startU: 27, type: 'dell1u' },
    ]
  },
  // Hueco InRow-2 (0.30 m) en X = -2.03, Z = -4.20
  {
    id: 'A4', row: 'A', x: -1.56, z: -4.20, rotY: 0,
    role: 'Almacenamiento SAN + NAS + ATS', uUsed: 8, powerW: 876,
    equipment: [
      { name: 'Brocade G610 FC 16G #1', u: 1, startU: 35, type: 'brocade' },
      { name: 'Brocade G610 FC 16G #2', u: 1, startU: 33, type: 'brocade' },
      { name: 'ATS Rack 1U #1 (p/ Brocade <10 ms)', u: 1, startU: 30, type: 'ats' },
      { name: 'ATS Rack 1U #2 (p/ Synology <10 ms)', u: 1, startU: 28, type: 'ats' },
      { name: 'NAS Synology RS3621xs+ (RAID 6)', u: 2, startU: 24, type: 'nas' },
      { name: 'SAN Dell PowerVault ME5012', u: 2, startU: 20, type: 'san' },
    ]
  },
  {
    id: 'A5', row: 'A', x: -0.94, z: -4.20, rotY: 0,
    role: 'Reserva de Crecimiento (5 años)', uUsed: 4, powerW: 1152,
    equipment: [
      { name: 'Espacio Reserva DL380 Gen11 #1', u: 2, startU: 28, type: 'reserve_slot' },
      { name: 'Espacio Reserva DL380 Gen11 #2', u: 2, startU: 24, type: 'reserve_slot' },
    ]
  },

  // FILA B (Z = -1.80, frente mirando hacia -Z -> rotY = Math.PI)
  {
    id: 'B1', row: 'B', x: -4.06, z: -1.80, rotY: Math.PI,
    role: 'Clúster Virtualización VMware', uUsed: 6, powerW: 2016,
    equipment: [
      { name: 'ESXi-01: HPE DL380 Gen11 (512 GB)', u: 2, startU: 30, type: 'vmware' },
      { name: 'ESXi-02: HPE DL380 Gen11 (512 GB)', u: 2, startU: 27, type: 'vmware' },
      { name: 'ESXi-03: HPE DL380 Gen11 (512 GB)', u: 2, startU: 24, type: 'vmware' },
    ]
  },
  {
    id: 'B2', row: 'B', x: -3.44, z: -1.80, rotY: Math.PI,
    role: 'Bóveda Backup & Cintas LTO-8', uUsed: 8, powerW: 1212,
    equipment: [
      { name: 'Dell PowerEdge R750 Backup-1', u: 2, startU: 30, type: 'dell2u' },
      { name: 'Dell PowerEdge R750 Backup-2', u: 2, startU: 27, type: 'dell2u' },
      { name: 'Librería LTO-8 HPE StoreEver MSL3040', u: 4, startU: 20, type: 'lto8' },
    ]
  },
  // Hueco InRow-3 (0.30 m) en X = -2.97, Z = -1.80
  {
    id: 'B3', row: 'B', x: -2.50, z: -1.80, rotY: Math.PI,
    role: 'Reserva Estratégica (10 años)', uUsed: 0, powerW: 1100,
    equipment: [{ name: 'Espacio Reserva Estratégica 42U', u: 28, startU: 8, type: 'blank_rack' }]
  },
  {
    id: 'B4', row: 'B', x: -1.88, z: -1.80, rotY: Math.PI,
    role: 'Reserva Estratégica (10 años)', uUsed: 0, powerW: 1100,
    equipment: [{ name: 'Espacio Reserva Estratégica 42U', u: 28, startU: 8, type: 'blank_rack' }]
  },
  {
    id: 'B5', row: 'B', x: -1.26, z: -1.80, rotY: Math.PI,
    role: 'Reserva Estratégica (10 años)', uUsed: 0, powerW: 1100,
    equipment: [{ name: 'Espacio Reserva Estratégica 42U', u: 28, startU: 8, type: 'blank_rack' }]
  },
];

// Posiciones reservadas para Bloque 3 (InRow DX 0.30 m)
export const INROW_SLOTS = [
  { id: 'InRow-1', row: 'A', x: -3.59, z: -4.20 },
  { id: 'InRow-2', row: 'A', x: -2.03, z: -4.20 },
  { id: 'InRow-3', row: 'B', x: -2.97, z: -1.80 },
];
