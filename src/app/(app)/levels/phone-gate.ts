/**
 * The device gate (D4): a phone is a coarse pointer below `lg`. CSS, not
 * script, so there is no moment before hydration where the real Start is
 * tappable on a phone; the server does not check the device.
 */
export const PHONE_QUERY = "(pointer: coarse) and (max-width: 1023px)";
export const ON_PHONE_HIDDEN = "[@media(pointer:coarse)_and_(max-width:1023px)]:hidden";
export const ON_PHONE_SHOWN = "hidden [@media(pointer:coarse)_and_(max-width:1023px)]:block";
