export interface Profile {
  username: string;
  displayName: string;
  bio: string;
  avatar: string;
  thaiName?: string;
  companyName?: string;
  phone?: string;
  email?: string;
  facebook?: string;
  instagram?: string;
  line?: string;
  youtube?: string;
  thaiNameFontSize?: number;
  nameFontSize?: number;
  bioFontSize?: number;
  backFontSize?: number;
  nameAlign?: string;
  links: Link[];
  theme: string;
  createdAt: string;
}

export interface Link {
  id: number;
  platform: string;
  url: string;
  title?: string;
}

export async function saveProfile(kv: KVNamespace, username: string, profile: Profile): Promise<void> {
  const key = `profile:${username.toLowerCase()}`;
  await kv.put(key, JSON.stringify(profile));
}

export async function getProfile(kv: KVNamespace, username: string): Promise<Profile | null> {
  const key = `profile:${username.toLowerCase()}`;
  const data = await kv.get(key);

  if (!data) {
    return null;
  }

  return JSON.parse(data) as Profile;
}

export async function listProfiles(kv: KVNamespace): Promise<Profile[]> {
  const list = await kv.list({ prefix: 'profile:' });
  const profiles: Profile[] = [];

  for (const item of list.keys) {
    const data = await kv.get(item.name);
    if (data) {
      profiles.push(JSON.parse(data) as Profile);
    }
  }

  return profiles;
}

export async function deleteProfile(kv: KVNamespace, username: string): Promise<void> {
  const key = `profile:${username.toLowerCase()}`;
  await kv.delete(key);
}
