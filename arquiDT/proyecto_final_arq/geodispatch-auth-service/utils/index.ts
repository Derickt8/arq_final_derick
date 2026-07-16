import moment from 'moment';
// Función para generar un sufijo aleatorio
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}
// Función para generar el número de cotización
export function generateRequestNumber(): string {
  const datePart = moment().format('YYYYMMDD');
  const randomSuffix = generateRandomSuffix(6); // Sufijo aleatorio de 4 caracteres
  return `SOLICITUD-${datePart}-${randomSuffix}`;
}
// Función para generar un sufijo aleatorio
export function generateRandomSuffix(length: number): string {
  const characters = '0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}
export function generateRandomCode(length: number): string {
  const characters: string =
    '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  let password: string = '';

  for (let i = 0; i < length; i++) {
    const randomIndex: number = Math.floor(Math.random() * characters.length);
    password += characters.charAt(randomIndex);
  }

  return password;
}
export function buildMenuTree(permissions: any[]) {
  if (!Array.isArray(permissions)) return [];

  // Extraemos solo los menús válidos desde los permisos
  const menus = permissions
    .map(p => p?.menu)
    .filter(m => m && m.id); // evita undefined

  // Normalizar nodos para que solo tengan la estructura necesaria
  const normalize = (m: any) => ({
    id: m.id,
    label: m.label,
    alias: m.alias,
    status: m.status,
    idParent: m.idParent ?? null,
    children: []
  });

  // Crear mapa id → menú normalizado
  const map = new Map<string, any>();
  menus.forEach(m => map.set(m.id, normalize(m)));

  // Construcción del árbol
  const roots: any[] = [];

  map.forEach(menu => {
    if (menu.idParent) {
      const parent = map.get(menu.idParent);
      if (parent) {
        parent.children.push(menu);
      } else {
        // Si no se encuentra el padre, lo tratamos como raíz
        roots.push(menu);
      }
    } else {
      roots.push(menu);
    }
  });
  return sortTree(roots);
}
export function buildRole(role: any) {
  return {
    id: role.id,
    name: role.name,
    alias: role.alias ?? '',
    description: role.description ?? '',
  }
}
export function sortTree(list: any[]) {
  list.sort((a, b) => a.label.localeCompare(b.label));
  list.forEach(item => sortTree(item.children));
  return list;
}

export function buildMenuTreeFromDbAndPermissions(
    menus: any[],
    permissions: any[],
    statusActive = 'A',
) {
    const permissionByAlias = new Map<string, any>();

    permissions
        .filter((p) => p.status === statusActive)
        .forEach((p) => {
            permissionByAlias.set(p.module, p);
        });

    const allowedMenus = menus.filter(
        (menu) =>
            menu.status === statusActive &&
            permissionByAlias.has(menu.alias),
    );

    const map = new Map<string, any>();

    allowedMenus.forEach((menu) => {
        const permission = permissionByAlias.get(menu.alias);

        map.set(menu.id, {
            id: menu.id,
            idModule: menu.idModule,
            module: menu.module
                ? {
                    id: menu.module.id,
                    name: menu.module.name,
                    alias: menu.module.alias,
                }
                : undefined,
            label: menu.label,
            alias: menu.alias,
            action: permission?.action || [],
            idParentMenu: menu.idParentMenu ?? null,
            children: [],
        });
    });

    const tree: any[] = [];

    map.forEach((menu) => {
        if (menu.idParentMenu && map.has(menu.idParentMenu)) {
            map.get(menu.idParentMenu).children.push(menu);
        } else {
            tree.push(menu);
        }
    });

    return tree;
}