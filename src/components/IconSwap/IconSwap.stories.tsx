import { HStack, Stack } from '@chakra-ui/react';
import { Meta, StoryObj } from '@storybook/react';
import { useEffect, useState } from 'react';

import { Button } from '../Button';
import { CheckIcon, CopyIcon, PlusIcon } from '../Icon';
import { IconButton } from '../IconButton';
import { Subtext } from '../Typography';
import { IconSwap } from '.';

/**
 * An icon that follows its control's state: one glyph turned (`rotate`) or
 * two glyphs crossfading (`crossfade`). Goes inside an `IconButton`.
 */
const meta = {
  title: 'Components/Motion/IconSwap',
  component: IconSwap,
  args: { swapped: false, from: <PlusIcon /> },
} satisfies Meta<typeof IconSwap>;

export default meta;

type Story = StoryObj<typeof meta>;

/** `+` turns 135° and lands as `×` — one glyph, no crossfade. */
export const Rotate: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Stack gap={3} align="flex-start">
        <IconButton
          aria-label="첨부"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <IconSwap swapped={open} from={<PlusIcon />} />
        </IconButton>
        <Subtext color="fg.muted" mb={0}>
          motion.base · emphasized. 버튼을 눌러 보세요.
        </Subtext>
      </Stack>
    );
  },
};

/** Copy → check: two glyphs that are not rotations of each other. */
export const Crossfade: Story = {
  render: () => {
    const [copied, setCopied] = useState(false);
    useEffect(() => {
      if (!copied) return;
      const t = setTimeout(() => setCopied(false), 1600);
      return () => clearTimeout(t);
    }, [copied]);
    return (
      <Stack gap={3} align="flex-start">
        <HStack gap={3}>
          <IconButton
            aria-label={copied ? '복사됨' : '복사'}
            onClick={() => setCopied(true)}
          >
            <IconSwap
              mode="crossfade"
              swapped={copied}
              from={<CopyIcon />}
              to={<CheckIcon />}
            />
          </IconButton>
          <Button size="sm" variant="secondary" onClick={() => setCopied(true)}>
            재생
          </Button>
        </HStack>
        <Subtext color="fg.muted" mb={0}>
          들어오는 아이콘 motion.base · emphasized, 나가는 아이콘 fast ·
          standard.
        </Subtext>
      </Stack>
    );
  },
};
