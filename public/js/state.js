/* Estado global mutável da aplicação. */

const baselineData = createCalibratedDataset();

let activeData = cloneObj(baselineData);

let selectedFocusUf = 'SP';

let nextClickTarget = 'stateA';

let mapMode = 'trend';

let activeGuidanceTab = 'prevention';

let liveApiOverride = {};

let autoRefreshTimer = null;

let toastTimer = null;
