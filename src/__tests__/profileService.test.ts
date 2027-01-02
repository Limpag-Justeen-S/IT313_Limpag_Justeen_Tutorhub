import type { ProfileRow } from '@/types/database';
import {
  fetchProfile,
  updateProfile,
  uploadAvatar,
  removeAvatar,
} from '@/services/profileService';

jest.mock('expo-file-system/legacy', () => ({
  readAsStringAsync: jest.fn(async () => 'dGVzdA=='),
  EncodingType: { Base64: 'base64' },
}));

jest.mock('base64-arraybuffer', () => ({
  decode: jest.fn(() => new Uint8Array([1, 2, 3])),
}));

type MockedClient = {
  from: jest.Mock;
  storage: {
    from: jest.Mock;
  };
};
type MockedBucket = {
  upload: jest.Mock;
  remove: jest.Mock;
  getPublicUrl: jest.Mock;
};

type MockedBuilder = {
  update: jest.Mock;
};

const { supabase } = jest.requireMock('@/lib/supabase') as {
  supabase: MockedClient;
};

const PROFILE: ProfileRow = {
  id: 'user-1',
  full_name: 'Ana Cruz',
  email: 'ana@ustp.edu.ph',
  avatar_url: null,
  bio: '',
  student_id: '2023123456',
  program: 'BSIT',
  year_level: '4',
  campus: 'USTP Villanueva Campus',
  created_at: '2026-12-14T00:00:00.000Z',
  updated_at: '2026-12-14T00:00:00.000Z',
};

function builder(result: { data: unknown; error: unknown }) {
  const chain: Record<string, unknown> = {};

  for (const method of ['select', 'insert', 'upsert', 'update', 'eq']) {
    chain[method] = jest.fn(() => chain);
  }

  chain.single = jest.fn(async () => result);
  chain.maybeSingle = jest.fn(async () => result);

  return chain;
}

beforeEach(() => {
  jest.clearAllMocks();

  supabase.from.mockImplementation(() =>
    builder({ data: PROFILE, error: null }),
  );

  supabase.storage.from.mockReturnValue({
    upload: jest.fn(async () => ({
      data: { path: 'user-1/avatar.jpg' },
      error: null,
    })),
    remove: jest.fn(async () => ({
      data: [],
      error: null,
    })),
    getPublicUrl: jest.fn(() => ({
      data: {
        publicUrl:
          'https://example.test/storage/v1/object/public/avatars/user-1/avatar.jpg',
      },
    })),
  });
});

describe('fetchProfile', () => {
  it('returns the existing student profile', async () => {
    const profile = await fetchProfile('user-1', {
      fullName: 'Ana Cruz',
      email: 'ana@ustp.edu.ph',
      studentId: '2023123456',
    });

    expect(profile.fullName).toBe('Ana Cruz');
    expect(profile.email).toBe('ana@ustp.edu.ph');
    expect(profile.studentId).toBe('2023123456');
  });

  it('creates a profile when no profile row exists', async () => {
    supabase.from
      .mockReturnValueOnce(
        builder({ data: null, error: null }),
      )
      .mockReturnValueOnce(
        builder({ data: PROFILE, error: null }),
      );

    const profile = await fetchProfile('user-1', {
      fullName: 'Ana Cruz',
      email: 'ana@ustp.edu.ph',
      studentId: '2023123456',
    });

    expect(profile.id).toBe('user-1');
    expect(supabase.from).toHaveBeenCalledWith('profiles');
  });

  it('reports an error when the profile cannot be loaded', async () => {
    supabase.from.mockReturnValueOnce(
      builder({
        data: null,
        error: { message: 'Database unavailable' },
      }),
    );

    await expect(
      fetchProfile('user-1', {
        fullName: 'Ana Cruz',
        email: 'ana@ustp.edu.ph',
        studentId: '2023123456',
      }),
    ).rejects.toThrow('Loading your profile failed.');
  });
});

describe('updateProfile', () => {
  it('updates the student profile', async () => {
    const profile = await updateProfile('user-1', {
      fullName: 'Ana Updated',
      bio: 'Computer Science student',
      yearLevel: '4',
    });

    expect(profile.id).toBe('user-1');

    const updateChain = supabase.from.mock.results[0]!.value

    expect(updateChain.update).toHaveBeenCalledWith({
      full_name: 'Ana Updated',
      bio: 'Computer Science student',
      year_level: '4',
    });
  });
});

describe('uploadAvatar', () => {
  it('uploads the photo and saves its public URL', async () => {
    const profile = await uploadAvatar('user-1', 'file://photo.jpg');

    expect(profile.id).toBe('user-1');

    const bucket = supabase.storage.from.mock.results[0]!.value as MockedBucket;

    expect(bucket.upload).toHaveBeenCalled();
    expect(bucket.getPublicUrl).toHaveBeenCalledWith(
      'user-1/avatar.jpg',
    );

    const updateChain = supabase.from.mock.results[0]!.value as MockedBuilder;

    expect(updateChain.update).toHaveBeenCalledWith(
      expect.objectContaining({
        avatar_url: expect.stringContaining('/avatar.jpg?updated='),
      }),
    );
  });

  it('reports an error when the photo upload fails', async () => {
    const bucket: MockedBucket = {
      upload: jest.fn(async () => ({
        data: null,
        error: { message: 'Storage unavailable' },
      })),
      remove: jest.fn(),
      getPublicUrl: jest.fn(),
    };

    supabase.storage.from.mockReturnValueOnce(bucket);

    await expect(
      uploadAvatar('user-1', 'file://photo.jpg'),
    ).rejects.toThrow('Photo upload failed. Storage unavailable');

    expect(bucket.upload).toHaveBeenCalled();
  });
});

describe('removeAvatar', () => {
  it('removes the photo and clears the profile avatar URL', async () => {
    const currentUrl =
      'https://example.test/storage/v1/object/public/avatars/user-1/avatar.jpg';

    const profile = await removeAvatar('user-1', currentUrl);

    expect(profile.id).toBe('user-1');

    const bucket = supabase.storage.from.mock.results[0]!.value

    expect(bucket.remove).toHaveBeenCalledWith([
      'user-1/avatar.jpg',
    ]);

    const updateChain = supabase.from.mock.results[0]!.value;

    expect(updateChain.update).toHaveBeenCalledWith({
      avatar_url: null,
    });
  });
});