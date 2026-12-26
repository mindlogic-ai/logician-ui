import { useState } from 'react';
import { Flex, Stack } from '@chakra-ui/react';
import { Meta, StoryObj } from '@storybook/react';

import { FieldRow } from '@/components/Form';
import { Input } from '@/components/Input';
import { Radio, RadioGroup } from '@/components/Radio';
import { SegmentedControl } from '@/components/SegmentedControl';
import { SelectField } from '@/components/Select';
import { Tag } from '@/components/Tag';
import { focusRing } from '@/utils/focusRing';

/** The examples shown on **Guidelines / Forms**. */
const meta = {
  title: 'Guidelines/Forms examples',
  // Pulled into the page with <Canvas>; not listed on their own.
  tags: ['!dev'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

const ACTIONS = [
  { value: 'allow', label: '허용' },
  { value: 'deny', label: '차단' },
];

/** A 44px target under a finger, whatever size the chip is drawn at. */
const touchTarget = { '@media (pointer: coarse)': { minHeight: '44px' } };

const CYCLES = ['매월', '매주', '분기마다', '학기마다', '초기화 안 함'];

const REASONS = [
  '사실과 다름',
  '질문을 이해하지 못함',
  '출처가 없음',
  '너무 김',
  '느림',
];

/** Two short answers, both in view, under a question that says what is decided. */
export const DoShowOptions: Story = {
  render: function DoShowOptions() {
    const [value, setValue] = useState('allow');
    return (
      <FieldRow label="이 규칙에 맞는 접속을 어떻게 할까요?">
        <SegmentedControl
          aria-label="이 규칙에 맞는 접속을 어떻게 할까요?"
          size="sm"
          w="fit-content"
          options={ACTIONS}
          value={value}
          onSelect={(next: string) => setValue(next)}
        />
      </FieldRow>
    );
  },
};

/** The same two answers behind a click, under a noun that says too little. */
export const DontHideOptions: Story = {
  render: function DontHideOptions() {
    const [value, setValue] = useState<string | null>('allow');
    return (
      <SelectField
        label="동작"
        options={ACTIONS}
        value={value}
        onChange={setValue}
      />
    );
  },
};

/** Up to seven options as chips that wrap. Each chip is a radio. */
export const DoChips: Story = {
  render: function DoChips() {
    const [value, setValue] = useState<string | null>('매월');
    return (
      <FieldRow label="사용량을 언제 초기화할까요?">
        <RadioGroup
          aria-label="사용량을 언제 초기화할까요?"
          value={value}
          onValueChange={(details) => setValue(details.value)}
        >
          <Flex gap={2} flexWrap="wrap">
            {CYCLES.map((cycle) => (
              // The hidden input takes the focus, so the ring goes on the item.
              <Radio
                key={cycle}
                value={cycle}
                mb={0}
                borderRadius="md"
                css={touchTarget}
                {...focusRing}
              >
                <Radio.Text>
                  <Tag size="sm" selected={cycle === value} cursor="pointer">
                    {cycle}
                  </Tag>
                </Radio.Text>
              </Radio>
            ))}
          </Flex>
        </RadioGroup>
      </FieldRow>
    );
  },
};

/** Several answers: chips that press on and off, so the picked ones stay in view. */
export const DoSeveral: Story = {
  render: function DoSeveral() {
    const label = '어떤 점이 아쉬웠나요? (선택)';
    const [values, setValues] = useState(['출처가 없음', '느림']);
    return (
      <FieldRow label={label}>
        <Flex role="group" aria-label={label} gap={2} flexWrap="wrap">
          {REASONS.map((reason) => (
            <Tag
              key={reason}
              as="button"
              size="sm"
              css={touchTarget}
              selected={values.includes(reason)}
              onClick={() =>
                setValues((current) =>
                  current.includes(reason)
                    ? current.filter((value) => value !== reason)
                    : [...current, reason]
                )
              }
            >
              {reason}
            </Tag>
          ))}
        </Flex>
      </FieldRow>
    );
  },
};

/** Facts keep their nouns; the placeholder is an example. */
export const DoNounForFacts: Story = {
  render: () => (
    <Stack gap={4}>
      <FieldRow label="이메일" required>
        <Input type="email" placeholder="name@company.com" />
      </FieldRow>
      <FieldRow label="이 예외가 왜 필요한가요?">
        <Input placeholder="예: 부산 지사에서 접속" />
      </FieldRow>
    </Stack>
  ),
};

/** A question for a fact, and the question said again in the field. */
export const DontQuestionForFacts: Story = {
  render: () => (
    <FieldRow
      label="이메일 주소가 무엇인가요?"
      helperText="이메일 주소를 입력해 주세요."
    >
      <Input type="email" placeholder="이메일 주소를 입력해 주세요" />
    </FieldRow>
  ),
};

const AUDIENCES = [
  { value: 'me', label: '나만' },
  { value: 'members', label: '구성원 전체' },
  { value: 'link', label: '링크가 있는 모든 사람' },
];

/** Nothing is picked for the reader, and the error is tied to the group by hand. */
export const DoLeaveEmpty: Story = {
  render: function DoLeaveEmpty() {
    const [value, setValue] = useState<string | null>(null);
    const error = value ? undefined : '볼 수 있는 사람을 골라 주세요.';
    return (
      <FieldRow
        label="누가 볼 수 있게 할까요?"
        required
        error={error}
        ids={{ errorText: 'audience-error' }}
      >
        <RadioGroup
          aria-label="누가 볼 수 있게 할까요?"
          required
          invalid={Boolean(error)}
          aria-describedby={error ? 'audience-error' : undefined}
          value={value}
          onValueChange={(details) => setValue(details.value)}
        >
          <Stack gap={2}>
            {AUDIENCES.map((audience) => (
              <Radio
                key={audience.value}
                value={audience.value}
                mb={0}
                css={touchTarget}
              >
                <Radio.Control />
                <Radio.Text>{audience.label}</Radio.Text>
              </Radio>
            ))}
          </Stack>
        </RadioGroup>
      </FieldRow>
    );
  },
};
