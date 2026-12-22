import {
  ClipboardEvent,
  CompositionEvent,
  ForwardedRef,
  forwardRef,
  KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Input as ChakraInput,
  InputGroup,
  mergeRefs,
  useFieldContext,
} from '@chakra-ui/react';

import { useTranslate } from '@/hooks/useTranslate';
import { noZoomOnFocus } from '@/theme/formControls';
import { MOTION_DURATION_MS } from '@/theme/motion';
import { disabledControl } from '@/utils/disabledControl';
import { formatNumber } from '@/utils/formatNumber';
import { mergeCss } from '@/utils/mergeCss';

import { CloseIcon } from '../Icon';
import { IconButton } from '../IconButton';
import { clearButtonHidden, clearDissolve } from './Input.styles';
import { InputProps } from './Input.types';

// Helper function for unformatting numbers
const unformatNumber = (value: string) => {
  // Remove commas and any non-digit characters except decimal point
  return value.replace(/,/g, '').replace(/[^\d.]/g, '');
};

// Helper function to calculate cursor position after formatting
const calculateCursorPosition = (
  oldValue: string,
  newValue: string,
  oldCursorPos: number
): number => {
  // Count commas before cursor in old value
  const commasBeforeCursorOld = (
    oldValue.slice(0, oldCursorPos).match(/,/g) || []
  ).length;

  // Get the position in the unformatted string
  const unformattedPos = oldCursorPos - commasBeforeCursorOld;

  // Count commas before this position in new value
  let newPos = 0;
  let unformattedCount = 0;

  for (
    let i = 0;
    i < newValue.length && unformattedCount < unformattedPos;
    i++
  ) {
    if (newValue[i] !== ',') {
      unformattedCount++;
    }
    newPos = i + 1;
  }

  return Math.min(newPos, newValue.length);
};

export const Input = forwardRef(
  (
    {
      leftIcon,
      rightIcon,
      onKeyDown,
      onCompositionEnd,
      onCompositionStart,
      onPaste,
      maxLength,
      value: propValue,
      onChange,
      size,
      wrapperProps,
      maskNumber = false,
      type,
      _hover,
      _focus,
      trimWhiteSpace = false,
      noSpaces = false,
      disabled,
      invalid,
      readOnly,
      borderColor,
      onClear,
      css,
      ...rest
    }: InputProps,
    ref?: ForwardedRef<HTMLInputElement>
  ) => {
    const rightElementRef = useRef<HTMLDivElement>(null);
    const [rightElementWidth, setRightElementWidth] = useState(0);
    const isComposing = useRef(false);
    const cursorPosition = useRef<number | null>(null);
    const [shouldRestoreCursor, setShouldRestoreCursor] = useState(false);
    const translate = useTranslate();
    // Our own handle on the element, for the clear button to return focus to;
    // the caller's `ref` may be a callback, which has no `.current` to read.
    const inputRef = useRef<HTMLInputElement>(null);
    // Memoised so the caller's callback ref is not detached and re-attached on
    // every render.
    const setRefs = useMemo(() => mergeRefs(ref, inputRef), [ref]);
    const [clearing, setClearing] = useState(false);
    const clearTimer = useRef<ReturnType<typeof setTimeout>>();
    useEffect(() => () => clearTimeout(clearTimer.current), []);
    // A surrounding `Field` (FieldRow, FormControl) can disable or lock the
    // input through context without either prop reaching us; the × has to
    // honour the same state the native input does.
    const field = useFieldContext();
    const isDisabled = !!(disabled || field?.disabled);
    const isReadOnly = !!(readOnly || field?.readOnly);

    // The end of a clear: empty the field and tell the caller. Runs when the
    // dissolve has played, or early if the user starts editing during it. The
    // DOM value is emptied directly too, so an edit that triggered this lands
    // in an empty field before React re-renders.
    const finishClear = () => {
      clearTimeout(clearTimer.current);
      if (inputRef.current) inputRef.current.value = '';
      setClearing(false);
      setCurrentValue('');
      onClear?.();
    };

    useEffect(() => {
      if (rightElementRef.current) {
        setRightElementWidth(rightElementRef.current.offsetWidth);
      }
    }, [rightElementRef.current]);

    // Restore cursor position after formatting
    useEffect(() => {
      if (
        shouldRestoreCursor &&
        cursorPosition.current !== null &&
        maskNumber &&
        type === 'number'
      ) {
        const inputElement = ref && 'current' in ref ? ref.current : null;
        if (inputElement) {
          inputElement.setSelectionRange(
            cursorPosition.current,
            cursorPosition.current
          );
          cursorPosition.current = null;
          setShouldRestoreCursor(false);
        }
      }
    }, [shouldRestoreCursor, maskNumber, type, ref]);

    // Format the value if maskNumber is true and type is number
    const getFormattedValue = (val: typeof propValue) => {
      if (
        maskNumber &&
        type === 'number' &&
        val !== undefined &&
        val !== null &&
        val !== ''
      ) {
        const numVal = typeof val === 'string' ? parseFloat(val) : val;
        if (!isNaN(numVal as number)) {
          return formatNumber(numVal as number);
        }
      }
      return val;
    };

    const [currentValue, setCurrentValue] = useState<
      string | number | readonly string[] | undefined
    >(getFormattedValue(propValue));

    useEffect(() => {
      setCurrentValue(getFormattedValue(propValue));
    }, [propValue]);

    // 한글 타이핑 관련 버그 해결을 위해 composition event handler들을 사용합니다
    const handleCompositionStart = (e: CompositionEvent<HTMLInputElement>) => {
      if (clearing) finishClear();
      isComposing.current = true;
      if (onCompositionStart) onCompositionStart(e);
    };

    const handleCompositionEnd = (e: any) => {
      isComposing.current = false;
      if (onCompositionEnd) onCompositionEnd(e);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      // Typing while the old text dissolves: finish the clear now, so the key
      // lands in an empty field instead of being wiped by the pending timer.
      if (
        clearing &&
        !e.ctrlKey &&
        !e.metaKey &&
        (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete')
      ) {
        finishClear();
      }

      if (e.key === 'Enter') {
        if (isComposing.current) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }

        if (onKeyDown) onKeyDown(e);
      }

      // trimWhiteSpace prop이 존재하고, 입력된 값이 아예 없는 경우만 스페이스바를 통한 공백 입력 금지
      // noSpaces prop이 존재하고, 스페이스바를 통한 공백 일체 입력 금지
      if (
        (noSpaces || (trimWhiteSpace && currentValue === '')) &&
        e.key.match(/\s/)
      ) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
    };

    // Helper function to create synthetic event with filtered value
    const createSyntheticEvent = (
      originalEvent: React.ChangeEvent<HTMLInputElement>,
      newValue: string
    ) => {
      // Create a new native event to ensure Formik properly updates
      const nativeEvent = Object.create(originalEvent.nativeEvent);
      const newTarget = {
        ...originalEvent.target,
        value: newValue,
        name: originalEvent.target.name,
      };

      // Create a new synthetic event that Formik will recognize
      const syntheticEvent = {
        ...originalEvent,
        nativeEvent,
        target: newTarget,
        currentTarget: newTarget,
      } as React.ChangeEvent<HTMLInputElement>;

      return syntheticEvent;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let processedValue = e.target.value;

      // Handle trimWhiteSpace: prevent initial spaces and trim pasted content
      if (trimWhiteSpace) {
        // If input becomes entirely whitespace, clear it
        if (processedValue.trim() === '') {
          setCurrentValue('');
          if (onChange) {
            onChange(createSyntheticEvent(e, ''));
          }
          return;
        }
        // Trim leading and trailing spaces from non-empty content
        processedValue = processedValue.trim();
      }

      // Handle noSpaces: remove all spaces
      // prevent whitespace insertion on copy paste bug
      if (noSpaces) {
        processedValue = processedValue.replace(/\s/g, '');
      }

      if (maskNumber && type === 'number') {
        const oldValue = String(currentValue || '');
        const oldCursorPos = e.target.selectionStart || 0;

        // Remove commas for processing
        const unformatted = unformatNumber(processedValue);

        // Update display value with formatting
        if (unformatted === '') {
          setCurrentValue('');
          cursorPosition.current = 0;
          setShouldRestoreCursor(true);
        } else {
          const num = parseFloat(unformatted);
          if (!isNaN(num)) {
            const newFormattedValue = formatNumber(num);
            setCurrentValue(newFormattedValue);

            // Calculate and store new cursor position
            cursorPosition.current = calculateCursorPosition(
              oldValue,
              newFormattedValue,
              oldCursorPos
            );
            setShouldRestoreCursor(true);
          } else {
            setCurrentValue(unformatted);
            cursorPosition.current = oldCursorPos;
            setShouldRestoreCursor(true);
          }
        }

        // Pass the raw numeric value to onChange
        if (onChange) {
          onChange(createSyntheticEvent(e, unformatted));
        }
      } else {
        setCurrentValue(processedValue);
        if (onChange) {
          onChange(createSyntheticEvent(e, processedValue));
        }
      }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      if (maskNumber && type === 'number' && e.target.value) {
        const numericValue = parseFloat(unformatNumber(e.target.value));
        if (!isNaN(numericValue)) {
          setCurrentValue(formatNumber(numericValue));

          if (rest.onBlur) {
            // Create a new native event to ensure Formik properly updates
            const nativeEvent = Object.create(e.nativeEvent);
            const newTarget = {
              ...e.target,
              value: numericValue.toString(),
              name: e.target.name,
            };

            // Create a new synthetic event that Formik will recognize
            const syntheticEvent = {
              ...e,
              nativeEvent,
              target: newTarget,
              currentTarget: newTarget,
            };

            rest.onBlur(syntheticEvent as React.FocusEvent<HTMLInputElement>);
          }
        }
      } else if (rest.onBlur) {
        rest.onBlur(e);
      }
    };

    // Uncontrolled fields start from `defaultValue`; `currentValue` only
    // follows `value` until the first edit.
    const shownValue = currentValue ?? rest.defaultValue;
    const hasValue =
      shownValue !== undefined &&
      shownValue !== null &&
      String(shownValue) !== '';
    const canClear = !!onClear && hasValue && !isDisabled && !isReadOnly;

    // The text dissolves first (`data-clearing`, one `fast` beat), then the
    // value goes. Focus is put back in the field before anything moves, so a
    // keyboard user who pressed the × lands where they will type next, and a
    // pointer user never leaves it (the button refuses focus on mouse down).
    const handleClear = () => {
      if (!canClear || clearing) return;
      inputRef.current?.focus();
      setClearing(true);
      clearTimer.current = setTimeout(finishClear, MOTION_DURATION_MS.fast);
    };

    const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
      if (clearing) finishClear();
      onPaste?.(e);
    };

    const clearButton = onClear ? (
      <IconButton
        size="xs"
        variant="ghost"
        aria-label={translate('clear') as string}
        // Kept in the layout while empty so the text never reflows when the
        // button appears; hidden from sight, pointer and keyboard instead.
        aria-hidden={!canClear || undefined}
        tabIndex={canClear ? undefined : -1}
        css={canClear ? undefined : clearButtonHidden}
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleClear}
      >
        <CloseIcon aria-hidden />
      </IconButton>
    ) : null;

    const endElement =
      clearButton || rightIcon ? (
        <div
          ref={rightElementRef}
          style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
        >
          {clearButton}
          {rightIcon}
        </div>
      ) : undefined;

    // If maskNumber is true and type is number, we need to use text type
    // to allow for comma formatting
    const inputType = maskNumber && type === 'number' ? 'text' : type;

    return (
      <InputGroup
        startElement={leftIcon}
        endElement={endElement}
        {...wrapperProps}
        // Chakra's InputElement defaults to `fg.muted`, darker than the
        // `border.control` outline. Icons without their own colour read `fg.icon`.
        startElementProps={{
          color: 'fg.icon',
          ...wrapperProps?.startElementProps,
        }}
        endElementProps={{ color: 'fg.icon', ...wrapperProps?.endElementProps }}
      >
        <ChakraInput
          ref={setRefs}
          size={size}
          maxLength={maxLength}
          value={currentValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          type={inputType}
          disabled={disabled}
          readOnly={readOnly}
          data-invalid={invalid || undefined}
          data-clearing={clearing || undefined}
          bg="bg.surface"
          color="fg.default"
          borderColor={
            borderColor ?? (invalid ? 'danger.fg' : 'border.control')
          }
          _hover={{
            borderColor: invalid ? 'danger.fg' : 'fg.icon',
            ..._hover,
          }}
          _focus={{
            borderColor: invalid ? 'danger.fg' : 'primary.main',
            boxShadow: invalid
              ? 'none'
              : '0 0 0 1px var(--chakra-colors-primary-main)',
            ..._focus,
          }}
          _invalid={{
            borderColor: 'danger.fg',
            _hover: {
              borderColor: 'danger.fg',
            },
            _focus: {
              borderColor: 'danger.fg',
            },
          }}
          _readOnly={{
            opacity: 1,
            cursor: 'not-allowed',
            bg: 'bg.subtle',
            color: 'fg.muted',
            borderColor: 'border.subtle',
            // Nothing can be typed here, so hovering must not promise an edit.
            _hover: {
              borderColor: 'border.subtle',
            },
          }}
          _disabled={{
            ...disabledControl,
            cursor: 'not-allowed',
            fontWeight: 'semibold',
          }}
          {...rest}
          css={mergeCss(
            noZoomOnFocus,
            onClear ? clearDissolve : undefined,
            {
              paddingInlineEnd: rightElementWidth,
              '--focus-color': 'var(--chakra-colors-primary-main)',
              '--error-color': 'var(--chakra-colors-danger-fg)',
            },
            css
          )}
        />
      </InputGroup>
    );
  }
);

Input.displayName = 'Input';
