/**
 * Field names should be in camelCase
 */
const routeNames = ['home', 'recipes', 'tasks', 'about', 'settings'] as const; // asserts a READONLY tuple

// typeof routeNames[number] === (typeof routeNames)[number]
type RouteName = (typeof routeNames)[number]; // creates a union type in this case 'events' | 'development'
export type RouteNameKey = keyof typeof ROUTE_NAMES;

/*
 * Creates a key/value pair.
 * Key: camelCase
 * Value: kebab-case
 *
 * @example
 *   events -> events
 *   otherExample -> other-example
 */
export const ROUTE_NAMES = Object.fromEntries(
  routeNames.map((name) => [
    name, // key
    name === 'home' ? '/' : name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase(),
  ])
) as Record<RouteName, string>;
