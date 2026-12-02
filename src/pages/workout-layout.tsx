import { gymmerModel } from '@/entities/gymmer';
import {
  formatUserFullName,
  getDefaultUserPhoto,
  UserAvatarList,
  UserAvatarListItem,
} from '@/entities/user';
import { viewerModel } from '@/entities/viewer';
import { TaskGroupStatus } from '@/shared/api';
import { useMatchExact } from '@/shared/lib/router';
import { Flex } from '@/shared/ui/flex';
import { PageLayout } from '@/shared/ui/page-layout';
import { useEffect, useMemo } from 'react';
import { Outlet, RouteHandle, useLocation, useNavigate } from 'react-router';

export const handle: RouteHandle = { root: true };

const Page = () => {
  const { master, gymer } = viewerModel.useViewer();
  const { pathname } = useLocation();

  const isIndex = useMatchExact();

  const { gymmers: masterGymmers, loading } = gymmerModel.useGymmers(
    Number(master?.master_id),
  );

  const navigate = useNavigate();

  const items = useMemo(() => {
    const currentGymerId = gymer?.gymer_id;

    return masterGymmers
      .map<UserAvatarListItem>((g) => ({
        id: g.gymer_id,
        name: formatUserFullName(g) ?? g.username,
        src: getDefaultUserPhoto(g),
      }))
      .sort((a, b) => {
        if (a.id === currentGymerId) return -1;
        if (b.id === currentGymerId) return 1;

        return (a.name ?? '').localeCompare(b.name ?? '');
      });
  }, [masterGymmers, gymer?.gymer_id]);

  const selectedItem = useMemo(() => {
    const [, gId] = pathname.split('/').filter(Boolean);
    return items.find((i) => String(i.id) === gId)?.id;
  }, [items, pathname]);

  const navigateToGymmer = (g: UserAvatarListItem) => {
    navigate(`${g.id}/${TaskGroupStatus.Planned}`);
  };

  useEffect(() => {
    if (isIndex) {
      navigate(`${gymer?.gymer_id}/${TaskGroupStatus.Planned}`);
    }
  }, [isIndex, gymer]);

  return (
    <PageLayout loading={loading} contentStyle={{ paddingBottom: 0 }}>
      <Flex height="100%" gap="small" style={{ overflow: 'hidden' }}>
        <UserAvatarList
          items={items}
          selected={selectedItem}
          onClick={navigateToGymmer}
        />

        <Outlet />
      </Flex>
    </PageLayout>
  );
};

export default Page;
