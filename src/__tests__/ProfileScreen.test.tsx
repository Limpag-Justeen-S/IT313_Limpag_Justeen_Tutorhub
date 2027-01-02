
import { Alert } from 'react-native';
import {
  fireEvent,
  render,
  waitFor,
  screen,
} from '@testing-library/react-native';

import { ProfileScreen } from '@/screens/ProfileScreen';

const mockRefreshUser = jest.fn();
const mockSignOut = jest.fn();
const mockNavigate = jest.fn();
const mockUpdate = jest.fn();
const mockUpload = jest.fn();
const mockRemove = jest.fn();

const mockProfile = {
  id: 'user-1',
  fullName: 'Ana Cruz',
  email: 'ana@ustp.edu.ph',
  studentId: '2023123456',
  avatarUrl: null,
  bio: 'Computer Science student',
  program: 'BSIT',
  yearLevel: '4',
  campus: 'USTP Villanueva Campus',
};

let mockQuery: Record<string, unknown>;

jest.mock('@/data/auth', () => ({
  useAuth: () => ({
    user: {
      fullName: 'Ana Cruz',
      email: 'ana@ustp.edu.ph',
    },
    signOut: mockSignOut,
    refreshUser: mockRefreshUser,
  }),
}));

jest.mock('@/hooks/useProfile', () => ({
  useProfileQuery: () => mockQuery,
  useUpdateProfile: () => ({
    mutateAsync: mockUpdate,
    isPending: false,
  }),
  useUploadAvatar: () => ({
    mutateAsync: mockUpload,
    isPending: false,
  }),
  useRemoveAvatar: () => ({
    mutate: mockRemove,
    isPending: false,
  }),
}));

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

jest.mock('@/utils/imagePicker', () => ({
  pickPhotoFromLibrary: jest.fn(async () => ({ status: 'cancelled' })),
  takePhotoWithCamera: jest.fn(async () => ({ status: 'cancelled' })),
}));

describe('ProfileScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockQuery = {
      data: mockProfile,
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    };

    mockUpdate.mockResolvedValue(mockProfile);
    mockUpload.mockResolvedValue(mockProfile);
    mockRefreshUser.mockResolvedValue(undefined);
    mockSignOut.mockResolvedValue(undefined);

    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('displays the student profile information', async () => {
  const view = await render(<ProfileScreen />);

  expect(view.getAllByText('Ana Cruz').length).toBeGreaterThan(0);
  expect(view.getAllByText('2023123456').length).toBeGreaterThan(0);
  expect(view.getAllByText('2023123456').length).toBeGreaterThan(0);
  expect(view.getAllByText('USTP Villanueva Campus').length).toBeGreaterThan(0);
  expect(view.getByText('Account information')).toBeTruthy();
});

  it('opens the edit profile form', async () => {
    const view = await render(<ProfileScreen />);

    await fireEvent.press(view.getByText('Edit Profile'));

    expect(view.getByText('Save Changes')).toBeTruthy();
    expect(view.getByTestId('profile-name')).toBeTruthy();
    expect(view.getByTestId('profile-student-id')).toBeTruthy();
  });

  it('cancels profile editing', async () => {
    const view = await render(<ProfileScreen />);

    await fireEvent.press(view.getByText('Edit Profile'));
    await fireEvent.press(view.getByText('Cancel Editing'));

    expect(view.getByText('Account information')).toBeTruthy();
    expect(view.getByText('Edit Profile')).toBeTruthy();
  });

  it('shows validation errors for an invalid full name', async () => {
    const view = await render(<ProfileScreen />);

    await fireEvent.press(view.getByText('Edit Profile'));
    await fireEvent.changeText(view.getByTestId('profile-name'), '');
    await fireEvent.press(view.getByText('Save Changes'));

    await waitFor(() => {
      expect(mockUpdate).not.toHaveBeenCalled();
    });
  });

  it('navigates to My Bookings', async () => {
    const view = await render(<ProfileScreen />);

    await fireEvent.press(view.getByText('My Bookings'));

    expect(mockNavigate).toHaveBeenCalledWith('MainTabs', {
      screen: 'MyBookings',
    });
  });

  it('saves valid profile changes', async () => {
    const view = await render(<ProfileScreen />);

    await fireEvent.press(view.getByText('Edit Profile'));

    await fireEvent.changeText(
      view.getByTestId('profile-name'),
      'Ana Updated',
    );

    await fireEvent.press(view.getByText('Save Changes'));

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith({
        fullName: 'Ana Updated',
        studentId: '2023123456',
        bio: 'Computer Science student',
        program: 'BSIT',
        yearLevel: '4',
        campus: 'USTP Villanueva Campus',
      });
    });

    expect(mockRefreshUser).toHaveBeenCalled();
  });

  it('shows the gallery and camera buttons', async () => {
    const view = await render(<ProfileScreen />);

    expect(view.getByTestId('change-photo')).toBeTruthy();
    expect(view.getByTestId('take-photo')).toBeTruthy();
  });

  it('shows the logout confirmation', async () => {
    const view = await render(<ProfileScreen />);

    fireEvent.press(view.getByText('Logout'));

    expect(Alert.alert).toHaveBeenCalledWith(
      'Log out of TutorHub?',
      'You can sign in again with your email.',
      expect.any(Array),
    );
  });
});