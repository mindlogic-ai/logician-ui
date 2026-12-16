import { HStack, Stack } from '@chakra-ui/react';
import { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

import { Button } from '../Button';
import { Subtext } from '../Typography';
import { SuccessMark } from '.';

/**
 * An inline "done": the check lands sharpening from a blur, its tick is stroked
 * a beat later, the label rises beside it, and the whole thing clears itself.
 */
const meta = {
  title: 'Components/Motion/SuccessMark',
  component: SuccessMark,
  args: { show: false, label: '저장됨' },
} satisfies Meta<typeof SuccessMark>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [saved, setSaved] = useState(false);
    return (
      <Stack gap={3} align="flex-start">
        <HStack gap={3} minH="32px">
          <Button size="sm" onClick={() => setSaved(true)}>
            저장
          </Button>
          <SuccessMark {...args} show={saved} onHide={() => setSaved(false)} />
        </HStack>
        <Subtext color="fg.muted" mb={0}>
          표시 motion.base · overshoot (blur 3px, scale .6 → 1), 체크는 beat
          뒤에 그려지고, 2초 뒤 fast 로 사라집니다. 다시 누르면 다시 재생됩니다.
        </Subtext>
      </Stack>
    );
  },
};
