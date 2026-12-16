import {
  InputElementProps,
  InputGroupProps,
  InputProps as ChakraInputProps,
} from '@chakra-ui/react';

export interface InputProps extends ChakraInputProps {
  leftIcon?: React.ReactElement;
  rightIcon?: React.ReactElement;
  wrapperProps?: InputGroupProps;
  leftElementProps?: InputElementProps;
  rightElementProps?: InputElementProps;
  maskNumber?: boolean;
  /** 빈값일 때 공백 입력 방지 및 복사 붙여넣기 시 앞뒤 공백 제거 */
  trimWhiteSpace?: boolean;
  /** 모든 공백을 허용하지 않음 */
  noSpaces?: boolean;
  /** Controls invalid visual state */
  invalid?: boolean;
  /**
   * Shows a × button at the end of the field while it has a value. Pressing it
   * dissolves the text (one `fast` beat), then calls this — reset your value
   * here — and leaves focus in the field. Not shown while `disabled` or
   * `readOnly`. Labelled with the `clear` translation ("지우기").
   */
  onClear?: () => void;
}
