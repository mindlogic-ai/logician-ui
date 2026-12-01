/**
 * `chakra-dayzed-datepicker` draws four month buttons in each calendar header:
 * `<<` `<` `>` `>>`. `<<` and `>>` jump 12 months, so after one click the
 * picked range sits in a month nobody is looking at and reads as cleared,
 * although the value never changed. The pickers keep only `<` and `>`.
 *
 * The library's `dateNavBtnProps` reach all four buttons alike, so the two are
 * picked out by the `aria-label` the library gives them (`getBackProps` /
 * `getForwardProps` with `offset: 12`, `chakra-dayzed-datepicker@3.0.0`).
 * Goes on `calendarPanelProps.headerProps`, the row that holds the buttons.
 */
export const hideYearNavCss = {
  '& > button[aria-label="Go back 12 months"], & > button[aria-label="Go forward 12 months"]':
    { display: 'none' },
};
