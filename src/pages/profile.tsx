import { NotificationCount, notificationModel } from '@/entities/notification';
import { viewerModel } from '@/entities/viewer';
import { PolicyDrawer } from '@/features/policy-consent';
import { Api, UserProfileLanguageCodeEnum } from '@/shared/api';

import { notify } from '@/shared/lib/notification';
import { useTheme, useThemes } from '@/shared/lib/theme';
import { ActionListItem } from '@/shared/ui/action-list-item';
import { Flex } from '@/shared/ui/flex';
import { PageLayout } from '@/shared/ui/page-layout';
import { Card, Form, Select, Space, Typography } from 'antd';
import { RcFile } from 'antd/es/upload';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RouteHandle, useNavigate } from 'react-router';

export const handle: RouteHandle = { root: true };

import { useI18nContext } from '@/app/providers/with-i18n';
import {
  ProfileDescription,
  ProfileHero,
  ProfileName,
  ProfileToggle,
} from '@/widgets/user-profile';
import {
  BellIcon,
  CaretDownIcon,
  FileTextIcon,
  PaletteIcon,
  TranslateIcon,
  UserPlusIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react';
const { Title } = Typography;

const mapInitialValues = (
  viewer: ReturnType<typeof viewerModel.useViewer>,
) => ({
  description: viewer.master?.description ?? '',
  is_private: viewer.master?.is_private ?? false,
});

export default function Page() {
  const { token } = useTheme();

  const viewer = viewerModel.useViewer();
  const setViewer = viewerModel.useSetViewer();
  const { unread, pendingRequests } = notificationModel.useNotifications();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language, setLanguage, languages } = useI18nContext();
  const { themes, theme, setTheme } = useThemes();
  const [form] = Form.useForm<ReturnType<typeof mapInitialValues>>();
  const [policyOpen, setPolicyOpen] = useState(false);

  const initialValues = useMemo(() => mapInitialValues(viewer), [viewer]);

  const refreshViewer = async () => {
    const fresh = await Api.user.getUserDataByTelegramId(
      viewer.telegram_id ?? viewer.user_id,
    );
    if (fresh) {
      setViewer(fresh);
    }
  };

  const uploadPhoto = async (file: RcFile) => {
    try {
      await Api.user.addUserImage(viewer.user_id, { image: file });
      await refreshViewer();
      notify.success(t('profile.photoUploaded'));
    } catch (e) {
      notify.error(t('profile.photoUploadFailed'));
    }
  };

  const deletePhoto = async (url: string) => {
    try {
      await Api.user.deleteUserImage(viewer.user_id, { image_url: url });
      await refreshViewer();
      notify.success(t('profile.photoDeleted'));
    } catch (e) {
      notify.error(t('profile.photoDeleteFailed'));
    }
  };

  const updateProfileField = async (
    payload: Parameters<typeof Api.user.updateMasterProfile>[1],
  ) => {
    await Api.user.updateMasterProfile(viewer.master!.master_id!, payload);
    await refreshViewer();
  };

  const updateLanguage = async (lang: UserProfileLanguageCodeEnum) => {
    if (lang === viewer.language_code) return;
    await Api.user.updateUserProfile(viewer.user_id, { language_code: lang });
    await refreshViewer();
  };

  useEffect(() => {
    updateLanguage(language as UserProfileLanguageCodeEnum);
  }, [language]);

  const updateTheme = async (code: string) => {
    if (code === viewer.theme_cd) return;
    await Api.user.updateUserProfile(viewer.user_id, { theme_cd: code });
    await refreshViewer();
  };

  useEffect(() => {
    updateTheme(theme);
  }, [theme]);

  return (
    <PageLayout pageStyle={{ paddingTop: 0 }} contentStyle={{ padding: 0 }}>
      <Flex height="100%" style={{ overflowY: 'auto' }}>
        <Flex style={{ position: 'relative' }}>
          <ProfileHero
            user={viewer}
            toolbarHidden={false}
            onUploadPhoto={uploadPhoto}
            onDeletePhoto={deletePhoto}
          />
          <ProfileName readOnly user={viewer} />
        </Flex>

        <Flex p={token.paddingSM} gap={token.paddingSM}>
          <Form form={form} layout="vertical" initialValues={initialValues}>
            <Form.Item name="description">
              <ProfileDescription
                onBlur={(e) =>
                  updateProfileField({ description: e.target.value })
                }
              />
            </Form.Item>

            <Form.Item
              name="is_private"
              valuePropName="checked"
              style={{ margin: 0 }}
            >
              <ProfileToggle
                onChange={(checked) =>
                  updateProfileField({ is_private: checked })
                }
              />
            </Form.Item>
          </Form>

          <Title level={4}>{t('profile.actions')}</Title>

          <Space direction="vertical" style={{ width: '100%' }}>
            <ActionListItem
              nav
              icon={<UsersThreeIcon weight="fill" size={28} />}
              onClick={() => navigate('/profile/masters')}
            >
              {t('profile.listMasters')}
            </ActionListItem>

            <ActionListItem
              nav
              icon={<UsersThreeIcon weight="fill" size={28} />}
              onClick={() => navigate('/profile/gymmers')}
            >
              {t('profile.myGymmers')}
            </ActionListItem>

            <ActionListItem
              nav
              icon={<BellIcon weight="fill" size={28} />}
              extra={<NotificationCount value={unread} />}
              onClick={() => navigate('/profile/notifications')}
            >
              {t('profile.notifications')}
            </ActionListItem>

            <ActionListItem
              nav
              icon={<UserPlusIcon weight="fill" size={28} />}
              extra={<NotificationCount value={pendingRequests} />}
              onClick={() => navigate('/profile/requests')}
            >
              {t('profile.requests')}
            </ActionListItem>
          </Space>

          <Title level={4}>{t('profile.settings')}</Title>

          <Space direction="vertical" style={{ width: '100%' }}>
            <Card
              styles={{
                body: {
                  padding: token.paddingSM,
                  paddingLeft: token.paddingXXS,
                },
              }}
            >
              <Select
                value={language}
                onChange={setLanguage}
                style={{ width: '100%' }}
                prefix={
                  <TranslateIcon
                    size={28}
                    color={token.colorText}
                    style={{ marginRight: token.paddingSM }}
                  />
                }
                suffixIcon={<CaretDownIcon color={token.colorText} />}
                options={languages.map(({ code, nativeName }) => ({
                  value: code,
                  label: nativeName,
                }))}
              />
            </Card>
            <Card
              styles={{
                body: {
                  padding: token.paddingSM,
                  paddingLeft: token.paddingXXS,
                },
              }}
            >
              <Select
                value={theme || undefined}
                onChange={setTheme}
                placeholder={t('profile.theme')}
                style={{ width: '100%' }}
                prefix={
                  <PaletteIcon
                    size={28}
                    color={token.colorText}
                    style={{ marginRight: token.paddingSM }}
                  />
                }
                suffixIcon={<CaretDownIcon color={token.colorText} />}
                options={themes.map((code) => ({
                  value: code,
                  label: t(`themes.${code}`),
                }))}
              />
            </Card>

            <ActionListItem
              icon={<FileTextIcon weight="fill" size={28} />}
              onClick={() => setPolicyOpen(true)}
            >
              {t('profile.policy')}
            </ActionListItem>
          </Space>
        </Flex>
      </Flex>

      <PolicyDrawer
        mode="view"
        open={policyOpen}
        onClose={() => setPolicyOpen(false)}
      />
    </PageLayout>
  );
}
