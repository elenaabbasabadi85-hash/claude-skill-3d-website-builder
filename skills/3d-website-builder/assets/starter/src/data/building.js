/* The building as numbers. The photo in images.building must be made from exactly these (see `npm run clay`).
   Change a number here -> make a new clay picture -> make a new photo. Never change only one of them.
   FLOORS: height of each floor line, bottom to top. VOL: [x left, x right, z back, z front] for each floor.
   The number of departments in content.js must equal VOL.length. */
export const FLOORS = [0, 4.6, 8.3, 12, 15.7, 19.4];
export const VOL = [[-11.2, 11.2, -6.8, 6], [-11.2, 11.2, -6.8, 6.6], [-11.2, 12.4, -6.8, 7.4], [-11.2, 11.2, -6.8, 6.6], [-7.4, 11.2, -6.8, 4.6]];
/* height = camera height. Aim target[1] at about half the building's height; keep the right third of the picture empty for the signs. */
export const CAM = { fov: 30, az: 26 * Math.PI / 180, dist: 58, height: 9, target: [5.5, 9, 0] };
/* entrance header that carries the sign: centre x, centre y, front z, width */
export const SIGN = { x: -3.5, y: 4.65, z: 9.64, w: 11.5 };
