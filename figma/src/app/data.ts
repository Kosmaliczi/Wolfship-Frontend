import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock3,
  FileText,
  Gauge,
  MapPinned,
  Package,
  QrCode,
  Route,
  Search,
  Shield,
  ShoppingBag,
  SquarePen,
  Truck,
  Users,
  Warehouse,
  Zap,
} from 'lucide-react';

export type Role = 'recipient' | 'courier' | 'admin';
export type SectionId = 'home' | 'tracking' | 'shipments' | 'dashboard' | 'tasks' | 'scan' | 'operations' | 'users' | 'routing' | 'login';

export type EndpointGroup = {
  module: string;
  summary: string;
  endpoints: Array<{
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    path: string;
    access: string;
    description: string;
  }>;
};

export const roleOrder: Role[] = ['recipient', 'courier', 'admin'];

export const roleLabels: Record<Role, string> = {
  recipient: 'Odbiorca',
  courier: 'Kurier',
  admin: 'Admin',
};

export const roleBadges: Record<Role, string> = {
  recipient: 'bg-[#b7f7c9]/15 text-[#b7f7c9] border-[#b7f7c9]/30',
  courier: 'bg-[#9fd7ff]/15 text-[#9fd7ff] border-[#9fd7ff]/30',
  admin: 'bg-[#ffe28a]/15 text-[#ffe28a] border-[#ffe28a]/30',
};

export const roleSections: Record<Role, Array<{ id: SectionId; label: string; icon: typeof Package }>> = {
  recipient: [
    { id: 'home', label: 'Start', icon: Package },
    { id: 'tracking', label: 'Śledzenie', icon: Search },
    { id: 'shipments', label: 'Przesyłki', icon: ShoppingBag },
  ],
  courier: [
    { id: 'dashboard', label: 'Panel', icon: Gauge },
    { id: 'tasks', label: 'Zadania', icon: Truck },
    { id: 'scan', label: 'Skan', icon: QrCode },
  ],
  admin: [
    { id: 'dashboard', label: 'Panel', icon: Gauge },
    { id: 'users', label: 'Użytkownicy', icon: Users },
    { id: 'routing', label: 'Routing', icon: Route },
    { id: 'operations', label: 'Operacje', icon: Activity },
  ],
};

export const heroMetrics = [
  { label: 'Endpointów API', value: '21', icon: FileText },
  { label: 'Migracji Flyway', value: '12', icon: Route },
  { label: 'Moduły backendu', value: '7', icon: Package },
  { label: 'Role użytkowników', value: '3', icon: Shield },
];

export const endpointGroups: EndpointGroup[] = [
  {
    module: 'Auth',
    summary: 'Logowanie, rejestracja, zmiana hasła i odświeżanie sesji.',
    endpoints: [
      { method: 'POST', path: '/api/v1/auth/login', access: 'Public', description: 'Zwraca access i refresh token.' },
      { method: 'POST', path: '/api/v1/auth/register', access: 'Public', description: 'Tworzy konto i zwraca dane użytkownika.' },
      { method: 'POST', path: '/api/v1/auth/refresh', access: 'Public', description: 'Odświeża access token.' },
      { method: 'POST', path: '/api/v1/auth/change-password', access: 'Authenticated', description: 'Zmienia hasło aktywnego użytkownika.' },
      { method: 'POST', path: '/api/v1/auth/logout', access: 'Authenticated', description: 'Unieważnia aktywną sesję.' },
    ],
  },
  {
    module: 'Users',
    summary: 'CRUD użytkowników tylko dla admina.',
    endpoints: [
      { method: 'POST', path: '/api/v1/users', access: 'ADMIN', description: 'Tworzy użytkownika lub konto kuriera.' },
      { method: 'GET', path: '/api/v1/users', access: 'ADMIN', description: 'Pobiera wszystkich użytkowników.' },
      { method: 'GET', path: '/api/v1/users/{id}', access: 'ADMIN', description: 'Pobiera szczegóły użytkownika.' },
      { method: 'PUT', path: '/api/v1/users/{id}', access: 'ADMIN', description: 'Aktualizuje dane użytkownika.' },
      { method: 'DELETE', path: '/api/v1/users/{id}', access: 'ADMIN', description: 'Dezaktywuje użytkownika.' },
    ],
  },
  {
    module: 'Shipments',
    summary: 'Tworzenie, podgląd, anulowanie i etykieta przesyłki.',
    endpoints: [
      { method: 'POST', path: '/api/v1/shipments', access: 'Authenticated', description: 'Tworzy nową przesyłkę.' },
      { method: 'GET', path: '/api/v1/shipments', access: 'Authenticated', description: 'Pobiera przesyłki zalogowanego nadawcy.' },
      { method: 'GET', path: '/api/v1/shipments/{trackingNumber}', access: 'Public', description: 'Pobiera podgląd przesyłki po numerze.' },
      { method: 'DELETE', path: '/api/v1/shipments/{trackingNumber}', access: 'Authenticated', description: 'Anuluje przesyłkę nadawcy.' },
      { method: 'GET', path: '/api/v1/shipments/{trackingNumber}/label', access: 'Authenticated', description: 'Zwraca PDF etykiety.' },
    ],
  },
  {
    module: 'Tracking',
    summary: 'Publiczna historia zdarzeń dla numeru przesyłki.',
    endpoints: [
      { method: 'GET', path: '/api/v1/tracking/{trackingNumber}/history', access: 'Public', description: 'Zwraca pełną historię statusów.' },
    ],
  },
  {
    module: 'Operations',
    summary: 'Zadania kuriera i admina, skanowanie oraz przypisywanie kurierów.',
    endpoints: [
      { method: 'POST', path: '/api/v1/operations/scan', access: 'COURIER', description: 'Rejestruje skan przesyłki.' },
      { method: 'GET', path: '/api/v1/operations/my-tasks', access: 'COURIER', description: 'Pobiera zadania przypisane kurierowi.' },
      { method: 'GET', path: '/api/v1/operations/unassigned-tasks', access: 'ADMIN', description: 'Pobiera nieprzydzielone zadania.' },
      { method: 'POST', path: '/api/v1/operations/couriers', access: 'ADMIN', description: 'Przypisuje lub rejestruje kuriera.' },
      { method: 'GET', path: '/api/v1/operations/couriers/{courierId}', access: 'ADMIN', description: 'Pobiera profil kuriera.' },
    ],
  },
  {
    module: 'Routing',
    summary: 'Obliczona trasa dla przesyłki.',
    endpoints: [
      { method: 'GET', path: '/api/v1/routing/shipments/{shipmentId}/route', access: 'ADMIN', description: 'Zwraca zaplanowaną trasę wysyłki.' },
    ],
  },
];

export const publicTrackingCard = {
  trackingNumber: 'WS-2026-050612',
  status: 'IN_TRANSIT',
  currentLocation: 'Katowice Distribution Center',
  destination: 'Krakow, Poland',
  estimatedDelivery: '2026-05-08',
  sender: 'Warsaw Hub',
  recipient: 'Jan Kowalski',
  events: [
    { status: 'DELIVERED', location: 'Krakow, Poland', timestamp: '2026-05-08 14:30', description: 'Paczka dostarczona.' },
    { status: 'OUT_FOR_DELIVERY', location: 'Katowice Distribution Center', timestamp: '2026-05-07 09:15', description: 'Przekazana do doręczenia.' },
    { status: 'AT_HUB', location: 'Warsaw Hub', timestamp: '2026-05-06 18:45', description: 'Dotarła do hubu.' },
    { status: 'PICKED_UP', location: 'Warsaw, Poland', timestamp: '2026-05-06 10:00', description: 'Przesyłka odebrana przez kuriera.' },
    { status: 'CREATED', location: 'Warsaw, Poland', timestamp: '2026-05-05 15:20', description: 'Utworzono przesyłkę.' },
  ],
};

export const recipientShipments = [
  { id: 'WS-2026-001', destination: 'Warszawa', status: 'CREATED', eta: 'dzisiaj 18:00', size: 'M', labelReady: true },
  { id: 'WS-2026-002', destination: 'Kraków', status: 'IN_TRANSIT', eta: 'jutro 13:20', size: 'L', labelReady: true },
  { id: 'WS-2026-003', destination: 'Gdańsk', status: 'AT_HUB', eta: 'jutro 09:10', size: 'S', labelReady: false },
];

export const courierTasks = [
  { id: 'TK-1021', shipment: 'WS-2026-090012', action: 'Pickup', hub: 'Warsaw Central Hub', due: '10:40', priority: 'High' },
  { id: 'TK-1022', shipment: 'WS-2026-090013', action: 'Delivery', hub: 'Katowice Distribution Center', due: '12:20', priority: 'High' },
  { id: 'TK-1023', shipment: 'WS-2026-090014', action: 'Pickup', hub: 'Lodz Hub', due: '15:50', priority: 'Medium' },
];

export const courierPerformance = [
  { label: 'On-Time Delivery', value: '98.5%' },
  { label: 'Route Completion', value: '156/200' },
  { label: 'Scans Today', value: '42' },
  { label: 'Average Stop Time', value: '4m 18s' },
];

export const adminUsers = [
  { name: 'Jan Kowalski', role: 'Courier', email: 'jan.k@wolfship.pl', status: 'Active', deliveries: 234 },
  { name: 'Anna Nowak', role: 'Courier', email: 'anna.n@wolfship.pl', status: 'Active', deliveries: 198 },
  { name: 'Piotr Wiśniewski', role: 'Admin', email: 'piotr.w@wolfship.pl', status: 'Active', deliveries: 0 },
  { name: 'Maria Kowalczyk', role: 'Recipient', email: 'maria.k@wolfship.pl', status: 'Active', deliveries: 12 },
];

export const adminHubs = [
  { name: 'Warsaw Central Hub', location: 'Warszawa, PL', shipments: 1247, status: 'Active' },
  { name: 'Krakow Distribution', location: 'Kraków, PL', shipments: 856, status: 'Active' },
  { name: 'Gdańsk Port Hub', location: 'Gdańsk, PL', shipments: 623, status: 'Active' },
  { name: 'Wrocław Regional', location: 'Wrocław, PL', shipments: 445, status: 'Maintenance' },
];

export const adminZones = [
  { name: 'Mazowieckie', teryt: '14', hub: 'Warsaw Central Hub', coverage: '34% of national volume' },
  { name: 'Małopolskie', teryt: '12', hub: 'Krakow Distribution', coverage: '18% of national volume' },
  { name: 'Pomorskie', teryt: '22', hub: 'Gdańsk Port Hub', coverage: '12% of national volume' },
];

export const activityFeed = [
  { time: '10:45', action: 'New shipment created', user: 'Jan Kowalski', tone: 'info' },
  { time: '10:32', action: 'Hub status changed to Maintenance', user: 'System', tone: 'warning' },
  { time: '10:18', action: 'Delivery completed', user: 'Anna Nowak', tone: 'success' },
  { time: '10:05', action: 'New courier assigned', user: 'Admin', tone: 'info' },
];

export const roleDashboardStats: Record<Role, Array<{ label: string; value: string; change: string; icon: typeof Package }>> = {
  recipient: [
    { label: 'Aktywne przesyłki', value: '3', change: '+1 dziś', icon: Package },
    { label: 'Etykiety gotowe', value: '2', change: 'PDF ready', icon: FileText },
    { label: 'Powiadomienia', value: '5', change: '2 nieprzeczytane', icon: Activity },
    { label: 'Najszybsza dostawa', value: '18h', change: 'Kraków', icon: Clock3 },
  ],
  courier: [
    { label: 'Zadania aktywne', value: '24', change: '+4 od rana', icon: Truck },
    { label: 'Skany dziś', value: '42', change: 'stabilnie', icon: QrCode },
    { label: 'Objęte huby', value: '7', change: '3 trasy', icon: Warehouse },
    { label: 'Czas postoju', value: '4m', change: '-12%', icon: Clock3 },
  ],
  admin: [
    { label: 'Użytkownicy', value: '15,432', change: '+23%', icon: Users },
    { label: 'Huby aktywne', value: '47', change: '1 w serwisie', icon: Building2 },
    { label: 'Strefy dostawy', value: '128', change: '5 nowych', icon: MapPinned },
    { label: 'Zdrowie systemu', value: '99.9%', change: 'nominalnie', icon: Shield },
  ],
};
