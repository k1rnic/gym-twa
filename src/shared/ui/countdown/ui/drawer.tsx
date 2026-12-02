import { useToggle } from '@/shared/lib/hooks';
import { useTheme } from '@/shared/lib/theme';
import { useCountDown } from '@/shared/ui/countdown/lib';
import { Flex } from '@/shared/ui/flex';
import {
  ArrowArcLeftIcon,
  ArrowArcRightIcon,
  PlayIcon,
  XIcon,
} from '@phosphor-icons/react';
import { Button, Drawer, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

type Props = {
  progress: number;
  children?: React.ReactNode;
};

export const CircularProgress = ({ progress, children }: Props) => {
  const { token } = useTheme();

  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={token.colorBgBlur}
          strokeWidth="2"
        />

        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={token.colorPrimary}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 50 50)"
        />
      </svg>

      <Flex
        align="center"
        justify="center"
        style={{ position: 'absolute', inset: 0 }}
      >
        {children}
      </Flex>
    </div>
  );
};

export type CountDownDrawerProps = {
  disabled?: boolean;
  value: number;
};

export const CountDownDrawer = (props: CountDownDrawerProps) => {
  const { t } = useTranslation();

  const [opened, toggle] = useToggle();
  const [countDownValue, setCountDownValue] = useState(props.value);

  const countdown = useCountDown(countDownValue);
  const resetCountdown = countdown.reset;
  const startCountdown = countdown.start;

  const close = () => {
    toggle();
    countdown.stop();
  };

  const restart = () => {
    countdown.reset();
    countdown.start();
  };

  const adjustTime = (seconds: number) => {
    if (seconds > 0) {
      countdown.addSeconds(seconds);
      if (!countdown.isRunning) countdown.start();
    } else {
      countdown.removeSeconds(Math.abs(seconds));
    }
  };

  useEffect(() => {
    setCountDownValue(props.value);
    if (!opened) resetCountdown(props.value);
  }, [props.value, opened, resetCountdown]);

  useEffect(() => {
    if (opened) {
      startCountdown();
    }
  }, [opened, startCountdown]);

  return (
    <>
      <Button
        block
        size="middle"
        type="primary"
        icon={<PlayIcon weight="fill" size={18} />}
        disabled={props.disabled}
        onClick={close}
      >
        {t('common.start')}
      </Button>

      <Drawer
        title={
          <Flex
            vertical={false}
            justify="space-between"
            style={{ textAlign: 'center' }}
          >
            <Typography.Title level={3} style={{ margin: 0, flex: 1 }}>
              {t('common.timer')}
            </Typography.Title>
            <XIcon onClick={close} />
          </Flex>
        }
        height="70vh"
        placement="bottom"
        open={opened}
        closable={false}
        maskClosable
        onClose={close}
        styles={{ body: { paddingTop: 0 } }}
      >
        <Flex height="100%" width="100%" style={{ overflow: 'hidden' }}>
          <Flex
            vertical={false}
            align="center"
            justify="center"
            style={{ flex: 1, minHeight: 0, minWidth: 0, width: '100%' }}
          >
            <Button
              type="text"
              size="small"
              onClick={() => adjustTime(-15)}
              aria-label={`−${t('common.seekSeconds', { count: 15 })}`}
              style={{ flexShrink: 0, height: 'auto', padding: 8 }}
            >
              <Flex align="center" gap={4}>
                <ArrowArcLeftIcon size={20} />
                <Typography.Text>
                  −{t('common.seekSeconds', { count: 15 })}
                </Typography.Text>
              </Flex>
            </Button>
            <div
              style={{
                flex: '0 1 auto',
                width: 'min(100%, 55vh, 420px)',
                minWidth: 0,
                aspectRatio: '1',
                marginInline: 'auto',
              }}
            >
              <CircularProgress
                progress={
                  countDownValue > 0
                    ? Math.max(
                        0,
                        Math.min(1, 1 - countdown.remaining / countDownValue),
                      )
                    : 1
                }
              >
                <Typography.Text
                  style={{
                    fontSize: 'clamp(32px, 8vw, 112px)',
                    margin: 0,
                    flexShrink: 0,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {countdown.formatted}
                </Typography.Text>
              </CircularProgress>
            </div>
            <Button
              type="text"
              size="small"
              onClick={() => adjustTime(15)}
              aria-label={`+${t('common.seekSeconds', { count: 15 })}`}
              style={{ flexShrink: 0, height: 'auto', padding: 8 }}
            >
              <Flex align="center" gap={4}>
                <ArrowArcRightIcon size={20} />
                <Typography.Text>
                  +{t('common.seekSeconds', { count: 15 })}
                </Typography.Text>
              </Flex>
            </Button>
          </Flex>
          <Button block size="large" type="primary" onClick={restart}>
            {t('common.restart')}
          </Button>
        </Flex>
      </Drawer>
    </>
  );
};
