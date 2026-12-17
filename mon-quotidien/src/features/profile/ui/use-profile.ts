import { useStore } from '@/hooks/use-store';

import { healthStore, profileStore } from '../data/profile-store';
import {
  isDetailed,
  moduleOn,
  toggleDetailed,
  type DetailedPart,
  type HealthProfile,
  type ModuleId,
  type Profile,
} from '../domain';

export function useProfile() {
  const profile = useStore(profileStore);
  const health = useStore(healthStore);
  const on = (id: ModuleId) => moduleOn(profile.value, health.value, id);
  return {
    profile: profile.value,
    health: health.value,
    loaded: profile.loaded && health.loaded,
    on,
    detailed: (id: DetailedPart) => isDetailed(profile.value, id),
  };
}

export function updateProfile(change: Partial<Profile>): Promise<void> {
  return profileStore.update((p) => ({ ...p, ...change }));
}

export function updateHealth(change: Partial<HealthProfile>): Promise<void> {
  return healthStore.update((h) => ({ ...h, ...change }));
}

export function toggleModule(id: ModuleId): Promise<void> {
  return profileStore.update((p) => ({ ...p, modules: { ...p.modules, [id]: !p.modules[id] } }));
}

export function switchDetailed(id: DetailedPart): Promise<void> {
  return profileStore.update((p) => toggleDetailed(p, id));
}
