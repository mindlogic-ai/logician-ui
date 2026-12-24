import { HStack, Stack } from '@chakra-ui/react';
import { Meta, StoryObj } from '@storybook/react';
import { useEffect, useState } from 'react';

import { Button } from '../Button';
import { WorldSearchIcon } from '../Icon';
import { SwapTransition } from '../SwapTransition';
import { Subtext } from '../Typography';
import { ShimmerText } from '.';

/**
 * Status text with a highlight sweeping across it while the work it names is
 * running. CSS only; `active={false}` or reduced motion is plain text in the
 * same colour.
 */
const meta = {
  title: 'Components/Motion/ShimmerText',
  component: ShimmerText,
  args: { active: true, children: '웹 검색 중' },
} satisfies Meta<typeof ShimmerText>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [active, setActive] = useState(true);
    return (
      <Stack gap={4} align="flex-start">
        <Button size="sm" onClick={() => setActive((a) => !a)}>
          {active ? '멈추기' : '다시 재생'}
        </Button>
        <ShimmerText {...args} active={active} fontWeight="medium" />
        <Subtext color="fg.muted" mb={0}>
          motion.loop.sweep (1800ms) · linear. 꺼도 글자 색은 그대로입니다.
        </Subtext>
      </Stack>
    );
  },
};

const STEPS = ['웹 검색 중', '문서 12개 읽는 중', '답변 작성 중'];

/**
 * The status line it was made for: the label swaps in place (SwapTransition
 * `axis="y"` `blur`) and shimmers while its step runs. One line at a time —
 * the blur and the shimmer budget are both one element.
 */
export const StatusLine: Story = {
  render: () => {
    const [run, setRun] = useState(0);
    const [step, setStep] = useState(0);
    useEffect(() => {
      setStep(0);
      const timers = [1400, 2800, 4200].map((ms, i) =>
        setTimeout(() => setStep(i + 1), ms)
      );
      return () => timers.forEach(clearTimeout);
    }, [run]);
    const done = step >= STEPS.length;

    return (
      <Stack gap={4} align="flex-start">
        <Button size="sm" onClick={() => setRun((r) => r + 1)}>
          재생
        </Button>
        <HStack gap={2} color="fg.icon" minW="280px">
          <WorldSearchIcon />
          <SwapTransition
            transitionKey={step}
            axis="y"
            distance={4}
            blur
            overflow="visible"
          >
            <ShimmerText active={!done} fontWeight="medium">
              {done ? '답변 완료' : STEPS[step]}
            </ShimmerText>
          </SwapTransition>
        </HStack>
      </Stack>
    );
  },
};
