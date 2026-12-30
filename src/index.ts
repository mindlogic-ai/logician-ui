// Core Components
export * from './components/Accordion';
export * from './components/ActivityBorder';
export * from './components/Appear';
export * from './components/Avatar';
export * from './components/Badge';
export * from './components/Banner';
export * from './components/BottomSheet';
export * from './components/Breadcrumb';
export * from './components/Button';
export * from './components/Card';
export * from './components/Checkbox';
export * from './components/Chip';
export * from './components/Code';
export * from './components/CodeTabs';
export * from './components/Collapsible';
export * from './components/ColorMode';
export * from './components/Confetti';
export * from './components/Container';
export * from './components/ContentSwap';
export * from './components/CopyableCode';
export * from './components/CornerBadge';
export * from './components/CountBadge';
export * from './components/CountUp';
export * from './components/DatePicker';
export * from './components/DragPreview';
export * from './components/ErrorFallback';
export * from './components/ExpandableText';
export * from './components/FlyTo';

// File Components
export * from './components/FileInput';
export * from './components/FileItem';
export * from './components/FileList';

// Form Components
export * from './components/FieldTrigger';
export * from './components/Form';
export * from './components/FormControl';
export * from './components/FormLabel';

// Icon Components (wrapper only, individual icons available via @mindlogic-ai/logician-ui/icons)
export type { IconProps } from './components/Icon/_utils/createIcon';
export * from './components/IconButton';
export * from './components/IconSwap';

// Icon Utilities
export type {
  CreatedIcon,
  IconProps as CreateIconProps,
} from './components/Icon/_utils/createIcon';
export { createIcon } from './components/Icon/_utils/createIcon';
export { createIconGroup } from './components/Icon/_utils/createIconGroup';

// Info Components
export * from './components/InfoSprinkle';
export * from './components/InlineCode';

// Input Components
export * from './components/Input';
export * from './components/LineGraph';

// Loading Components
export * from './components/Loaders';
export * from './components/LogicianProvider';
export * from './components/Markdown';
export * from './components/Masonry';
export * from './components/MaxLengthIndicator';
export * from './components/Menu';
export * from './components/Modal';
export * from './components/MonthPicker';
export * from './components/Popover';

// Navigation Components
export * from './components/NavList';
export * from './components/Pagination';

// Input Variants
export * from './components/PasswordInput';
export * from './components/PinInput';

// Progress Components
export * from './components/ProgressBar';
export * from './components/RadialProgress';

// Interactive Components
export * from './components/Pulse';
export * from './components/Radio';
export * from './components/Reveal';
export * from './components/ScaledContext';
export * from './components/SeeMoreButton';
export * from './components/SegmentedControl';
export * from './components/SegmentedProgressBar';
export * from './components/Select';
export * from './components/Shake';
export * from './components/ShimmerText';
export * from './components/Slider';
export * from './components/Spinner';
export * from './components/StatusDot';
export * from './components/SuccessMark';
export * from './components/SwapTransition';
export * from './components/Switch';

// Layout Components
export * from './components/Table';
export * from './components/Tabs';
export * from './components/Tag';
export * from './components/Textarea';
export * from './components/Toast';
export * from './components/Tooltip';
export * from './components/Tree';
export * from './components/Workflow';
// Typography Components (excluding Link to avoid conflict with Link component)
export {
  Caption,
  H1,
  H2,
  H3,
  H4,
  H5,
  Link,
  LINK_RAMP,
  Overline,
  Subtext,
  Subtitle,
  Text,
} from './components/Typography';
// …and their prop types, which the block above never exported — so a consumer
// could not type a wrapper over `H3`/`Text` at all. `LinkProps` is deliberately
// left out: the root already exports a `Link` component from elsewhere and the
// name would collide.
export type {
  CaptionProps,
  H1Props,
  H2Props,
  H3Props,
  H4Props,
  H5Props,
  HeadingOwnProps,
  HeadingProps,
  OverlineProps,
  SubtextProps,
  SubtitleProps,
  TextProps,
  TypographyOwnProps,
  TypographyProps,
} from './components/Typography';

// Hooks
export { useHasHover } from './hooks/useHasHover';
export type { LanguageContextValue } from './hooks/useLanguage';
export { LanguageContext, useLanguage } from './hooks/useLanguage';

// Theme exports
export {
  createLogicianTheme,
  logicianConfig,
  type LogicianThemeOptions,
  normalizeSemanticOverrides,
  system,
  theme,
} from './theme';
export {
  colors,
  createSemanticColors,
  DEPRECATED_COLOR_TOKENS,
  type DeprecatedSemanticColorToken,
  type NeutralScale,
  type SecondaryScale,
  type SemanticColorToken,
  semanticTokens,
  SYSTEM_HUE_NAMES,
  type SystemHue,
} from './theme/colors';
export {
  CONTROL_RADIUS,
  CONTROL_SIZES,
  controlHeightToken,
  controlHeightVar,
  type ControlSize,
  controlSizes,
  type ControlSizeSpec,
  CORE_CONTROL_SIZES,
  type CoreControlSize,
  getControlSize,
} from './theme/controlSizes';
export { noZoomOnFocus } from './theme/formControls';
export {
  animationStyles,
  durations,
  easings,
  MOTION_DURATION_MS,
  MOTION_DURATION_S,
  MOTION_EASE,
  MOTION_EASE_CSS,
  MOTION_RUBBER_BAND,
  MOTION_SPRING,
  MOTION_STAGGER_MAX,
  type MotionDurationToken,
  type MotionEaseToken,
  type MotionSpringToken,
  type MotionStyleToken,
} from './theme/motion';
export { cubicBezier } from './utils/cubicBezier';
export { disabledControl, disabledText } from './utils/disabledControl';
export {
  FOCUS_RING_INSET_SHADOW,
  FOCUS_RING_SHADOW,
  focusRing,
  focusRingInset,
} from './utils/focusRing';
export { rubberBand, undoRubberBand } from './utils/rubberBand';
export { type SpringMotion, springTo } from './utils/spring';
export {
  staggerDelayMs,
  type StaggerProps,
  staggerProps,
} from './utils/staggerProps';
export { touchHitArea, unlabelledControlHitArea } from './utils/touchHitArea';

// Shared Types
export type {
  PolymorphicComponent,
  PolymorphicProps,
  PolymorphicRef,
} from './types/polymorphic';
export { polymorphic } from './types/polymorphic';
