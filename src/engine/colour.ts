import { LEVEL_COLOURS, NO_DATA_COLOUR, level, type Metric } from '../metrics'

/** Map fill for a value; missing data always gets the no-data colour, never a level colour. */
export const fillFor = (value: number | undefined, m: Metric): string => (value === undefined ? NO_DATA_COLOUR : LEVEL_COLOURS[level(value, m)])
