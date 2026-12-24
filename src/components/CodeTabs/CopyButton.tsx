import { useEffect, useRef, useState } from 'react';

import { useTranslate } from '@/hooks/useTranslate';

import { FaCheck, FaRegCopy } from '../Icon';
import { IconButton } from '../IconButton';
import { IconSwap } from '../IconSwap';
import { Tooltip } from '../Tooltip';
import { CODE_CHROME } from './CodeTabs.styles';

export interface CopyButtonProps {
  onCopy: (code: string) => void;
  code: string;
}

export const CopyButton = ({ onCopy, code }: CopyButtonProps) => {
  const translate = useTranslate();
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const label = translate(copied ? 'copied' : 'copy') as string;

  const handleCopyClick = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = code;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }

    onCopy(code);

    setCopied(true);
    clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Tooltip content={label} placement="top" open={copied || undefined}>
      <IconButton
        aria-label={label}
        borderRadius="full"
        size="sm"
        variant="ghost"
        color={CODE_CHROME.fgMuted}
        _hover={{
          bgColor: CODE_CHROME.bgHover,
          color: CODE_CHROME.fg,
        }}
        _active={{
          bgColor: CODE_CHROME.bgActive,
          color: CODE_CHROME.fg,
        }}
        onClick={handleCopyClick}
      >
        <IconSwap
          mode="crossfade"
          swapped={copied}
          from={<FaRegCopy boxSize="xs" />}
          to={<FaCheck boxSize="xs" />}
        />
      </IconButton>
    </Tooltip>
  );
};
