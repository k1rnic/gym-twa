import { masterModel } from '@/entities/master';
import { viewerModel } from '@/entities/viewer';
import { sendJoinRequest } from '@/features/join-request';
import { Api, GymerMasterStatus } from '@/shared/api';
import { notify } from '@/shared/lib/notification';
import { useTheme } from '@/shared/lib/theme';
import { Flex } from '@/shared/ui/flex';
import { PageLayout } from '@/shared/ui/page-layout';
import { Button, Empty } from 'antd';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';

import {
  ProfileDescription,
  ProfileHero,
  ProfileName,
} from '@/widgets/user-profile';

export default function Page() {
  const { token } = useTheme();
  const { masterId } = useParams();
  const { t } = useTranslation();

  const viewer = viewerModel.useViewer();

  const { masters, refresh, loading } = masterModel.useMasters(
    viewer.gymer?.gymer_id,
  );
  const [actionLoading, setActionLoading] = useState(false);

  const master = useMemo(
    () => masters.find((m) => m.master_id === Number(masterId)),
    [masterId, masters],
  );

  const handleSendRequest = async () => {
    if (!master) return;
    setActionLoading(true);
    try {
      await sendJoinRequest({
        sender: viewer.user_id,
        recipient: master.user_id!,
      });
      notify.success(t('profile.requestSent'));
      await refresh();
    } finally {
      setActionLoading(false);
    }
  };

  const handleBreak = async () => {
    if (!master) return;
    setActionLoading(true);
    try {
      await Api.user.masterGymerBreak({
        gymer_id: viewer.gymer!.gymer_id,
        master_id: master.master_id!,
      });
      notify.success(t('profile.detachedFromMaster'));
      await refresh();
    } finally {
      setActionLoading(false);
    }
  };

  const renderActions = useCallback(() => {
    switch (master?.status) {
      case GymerMasterStatus.CurrentMaster:
        return (
          <Button
            danger
            block
            type="primary"
            onClick={handleBreak}
            loading={actionLoading}
          >
            {t('profile.detachFromMaster')}
          </Button>
        );
      case GymerMasterStatus.AcceptsRequests:
        return (
          <Button
            block
            type="primary"
            onClick={handleSendRequest}
            loading={actionLoading}
            style={{ backgroundColor: token.colorInfo }}
          >
            {t('profile.sendRequest')}
          </Button>
        );
      default:
        return null;
    }
  }, [t, master?.status, actionLoading]);

  if (!master && !loading) {
    return (
      <PageLayout loading={loading}>
        <Flex height="100%" width="100%" align="center" justify="center">
          <Empty
            description={t('profile.masterNotFound')}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        </Flex>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      loading={loading}
      pageStyle={{ paddingTop: 0 }}
      contentStyle={{ padding: 0 }}
    >
      <Flex height="100%" style={{ overflowY: 'auto' }}>
        {master && (
          <Flex style={{ position: 'relative' }}>
            <ProfileHero user={master} />
            <ProfileName user={master} />
          </Flex>
        )}

        <Flex p={token.paddingSM} gap={token.paddingSM}>
          <ProfileDescription
            value={master?.description || t('profile.descriptionMissing')}
            disabled
          />
        </Flex>

        <Flex flex={1} p={token.paddingSM}>
          {renderActions()}
        </Flex>
      </Flex>
    </PageLayout>
  );
}
