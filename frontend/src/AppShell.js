import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { s } from './theme';
import { byId } from './data/catalog';
import { useApp } from './context/AppContext';
import NavigationRail from './components/NavigationRail';
import BottomTabBar from './components/BottomTabBar';
import LightboxModal from './components/LightboxModal';
import ToastBanner from './components/ToastBanner';
import ChatListScreen from './screens/ChatListScreen';
import ChatScreen from './screens/ChatScreen';
import ProfileScreen from './screens/ProfileScreen';
import DiscoverScreen from './screens/DiscoverScreen';
import SavedScreen from './screens/SavedScreen';
import MeScreen from './screens/MeScreen';

export default function AppShell() {
  const {
    wide, dockProfile, tab, currentId, activeId, profileId, threads, lightbox, toast,
    openChat, selectTab, setActiveId, setProfileId, setLightbox, setToast,
  } = useApp();

  const chatObj = currentId ? byId[currentId] : null;
  const chatThread = currentId ? threads[currentId] : null;

  const chatView = chatObj && chatThread ? (
    <ChatScreen
      key={chatObj.id}
      chat={chatObj}
      thread={chatThread}
      onBack={wide ? null : () => setActiveId(null)}
    />
  ) : null;

  const renderProfile = (id, onBack) => {
    const pChat = byId[id];
    if (!pChat) return null;
    return <ProfileScreen key={id} chat={pChat} onBack={onBack} />;
  };

  const mainForTab =
    tab === 'discover' ? <DiscoverScreen />
      : tab === 'saved' ? <SavedScreen />
        : tab === 'me' ? <MeScreen />
          : null;

  return (
    <SafeAreaView style={s.root} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar style="dark" />
      {wide ? (
        <View style={s.desktop}>
          <NavigationRail />
          <View style={s.listPanel}>
            <ChatListScreen
              activeId={tab === 'chats' ? currentId : null}
              onOpen={openChat}
              onDiscover={() => selectTab('discover')}
            />
          </View>
          <View style={s.mainPane}>
            {tab === 'chats' ? chatView : mainForTab}
            {profileId && !dockProfile && (
              <View style={s.mainOverlay}>
                {renderProfile(profileId, () => setProfileId(null))}
              </View>
            )}
          </View>
          {profileId && dockProfile && (
            <View style={s.rightPanel}>
              {renderProfile(profileId, () => setProfileId(null))}
            </View>
          )}
        </View>
      ) : profileId ? (
        renderProfile(profileId, () => setProfileId(null))
      ) : tab === 'chats' && chatObj ? (
        chatView
      ) : (
        <View style={s.fill}>
          <View style={s.fill}>
            {tab === 'chats' ? (
              <ChatListScreen
                activeId={activeId}
                onOpen={openChat}
                onDiscover={() => selectTab('discover')}
              />
            ) : mainForTab}
          </View>
          <BottomTabBar />
        </View>
      )}

      <LightboxModal uri={lightbox} onClose={() => setLightbox(null)} />
      <ToastBanner
        toast={toast}
        onPress={() => { if (toast?.chatId) openChat(toast.chatId); setToast(null); }}
        onDismiss={() => setToast(null)}
      />
    </SafeAreaView>
  );
}
