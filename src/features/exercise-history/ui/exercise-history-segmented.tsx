import { Flex } from '@/shared/ui/flex';
import { Segmented } from 'antd';
import { useRef, type ReactNode } from 'react';

export type HistorySegmentedOption = {
  label: ReactNode;
  value: string;
  title?: string;
  className?: string;
};

export type ExerciseHistorySegmentedProps = {
  value: string;
  options: HistorySegmentedOption[];
  onChange: (value: string) => void;
  block?: boolean;
};

/**
 * Segmented that only reacts to a real user gesture.
 *
 * The hidden radio inputs of the segmented control may emit a change event
 * without any user interaction, which silently overwrites the selected value.
 * The change is accepted only when a pointer or a key press preceded it.
 */
export const ExerciseHistorySegmented = ({
  value,
  options,
  onChange,
  block,
}: ExerciseHistorySegmentedProps) => {
  const intentRef = useRef(false);

  return (
    <Flex
      onPointerDownCapture={() => {
        intentRef.current = true;
      }}
      onKeyDownCapture={() => {
        intentRef.current = true;
      }}
    >
      <Segmented
        block={block}
        value={value}
        options={options}
        onChange={(next) => {
          if (!intentRef.current) {
            return;
          }

          intentRef.current = false;

          onChange(next as string);
        }}
      />
    </Flex>
  );
};
