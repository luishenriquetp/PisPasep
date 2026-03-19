# Citatio — React Native + Expo Bare Workflow

Projeto React Native com Expo Bare Workflow, configurado para rodar em **MacBook Air 2015** com **Xcode 14.2** usando **mise** para gerenciamento de versões.

---

## Ambiente

| Ferramenta     | Versão    | Observação                                      |
|----------------|-----------|-------------------------------------------------|
| macOS          | 12.7.1    | Monterey — máximo suportado no MacBook Air 2015 |
| Xcode          | 14.2      | Última versão compatível com este hardware      |
| React Native   | 0.72.1    | Última versão sem exigir Xcode ≥ 14.3           |
| Expo SDK       | 49        | Compatível com RN 0.72                          |
| Node           | 20.19.4   | Gerenciado via mise                             |
| Ruby           | 3.1.6     | Gerenciado via mise                             |
| Java           | 17.0.9    | Gerenciado via mise                             |
| CocoaPods      | 1.12.1    | Via Bundler/Gemfile                             |
| activesupport  | 7.0.8     | Fixado para evitar bug com CocoaPods            |

---

## Pré-requisitos

### 1. Instalar o mise

```bash
curl https://mise.run | sh
echo 'eval "$(~/.local/bin/mise activate zsh)"' >> ~/.zshrc
source ~/.zshrc
```

---

## Configuração do projeto

### `.mise.toml`

Arquivo na raiz do projeto. Gerencia Node, Ruby e Java com versões compatíveis:

```toml
[tools]
node = "20.19.4"
ruby = "3.1.6"
java = "17.0.9"

[env]
JAVA_HOME = "{{ xdg_data_home }}/mise/installs/java/17.0.9"
ANDROID_HOME = "{{ env.HOME }}/Library/Android/sdk"
_.path = [
  "{{ env.HOME }}/Library/Android/sdk/emulator",
  "{{ env.HOME }}/Library/Android/sdk/tools",
  "{{ env.HOME }}/Library/Android/sdk/platform-tools"
]
```

```bash
mise install
```

---

### `Gemfile`

Na raiz do projeto. Fixa as versões do CocoaPods e activesupport:

```ruby
source 'https://rubygems.org'

ruby '>= 3.1.0'

gem 'cocoapods', '1.12.1'
gem 'activesupport', '7.0.8'
```

> ⚠️ O `activesupport` 7.1+ quebra o CocoaPods 1.12/1.13 com Ruby 3.1. Manter fixado em `7.0.8` é obrigatório.

```bash
bundle install
```

---

### `ios/Podfile`

```ruby
require Pod::Executable.execute_command('node', ['-p',
  'require.resolve(
    "react-native/scripts/react_native_pods.rb",
    {paths: [process.argv[1]]},
  )', __dir__]).strip

platform :ios, min_ios_version_supported
prepare_react_native_project!

flipper_config = FlipperConfiguration.disabled

linkage = ENV['USE_FRAMEWORKS']
if linkage != nil
  Pod::UI.puts "Configuring Pod with #{linkage}ally linked Frameworks".green
  use_frameworks! :linkage => linkage.to_sym
end

target 'Citatio' do
  config = use_native_modules!

  flags = get_default_flags()

  use_react_native!(
    :path => config[:reactNativePath],
    :hermes_enabled => false,
    :fabric_enabled => flags[:fabric_enabled],
    :flipper_configuration => flipper_config,
    :app_path => "#{Pod::Config.instance.installation_root}/.."
  )

  target 'CitatioTests' do
    inherit! :complete
  end

  post_install do |installer|
    react_native_post_install(
      installer,
      config[:reactNativePath],
      :mac_catalyst_enabled => false
    )
    __apply_Xcode_12_5_M1_post_install_workaround(installer)

    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |config|
        config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '12.4'
        config.build_settings['GCC_PREPROCESSOR_DEFINITIONS'] ||= ['$(inherited)']
        config.build_settings['GCC_PREPROCESSOR_DEFINITIONS'] << 'FOLLY_NO_CONFIG=1'
        config.build_settings['GCC_PREPROCESSOR_DEFINITIONS'] << '_LIBCPP_ENABLE_CXX17_REMOVED_UNARY_BINARY_FUNCTION=1'
      end
    end
  end
end
```

> ⚠️ `hermes_enabled: false` é obrigatório — o Hermes causa bugs de compilação no Xcode 14.2.

---

### `ios/.xcode.env`

Aponta o Xcode para o Node gerenciado pelo mise:

```bash
export NODE_BINARY=$(~/.local/bin/mise which node)
```

---

### Fix do boost (URL desatualizada)

O `boost.podspec` do RN 0.72 aponta para o JFrog Artifactory, que está fora do ar. Corrija a URL antes de rodar o `pod install`:

```bash
sed -i '' 's|https://boostorg.jfrog.io/artifactory/main/release/1.76.0/source/boost_1_76_0.tar.bz2|https://archives.boost.io/release/1.76.0/source/boost_1_76_0.tar.bz2|' node_modules/react-native/third-party-podspecs/boost.podspec
```

> ⚠️ Este arquivo é sobrescrito toda vez que o `npm install` é rodado. Repita o comando se reinstalar as dependências.

---

## Instalação do projeto do zero

```bash
# 1. Instalar dependências Node
npm install

# 2. Corrigir URL do boost
sed -i '' 's|https://boostorg.jfrog.io/artifactory/main/release/1.76.0/source/boost_1_76_0.tar.bz2|https://archives.boost.io/release/1.76.0/source/boost_1_76_0.tar.bz2|' node_modules/react-native/third-party-podspecs/boost.podspec

# 3. Corrigir versão do Bundler
gem install bundler:2.3.27

# 4. Instalar gems
bundle install

# 5. Instalar pods
cd ios
bundle exec pod install
cd ..
```

---

## Rodando o projeto

```bash
# iOS
npx expo run:ios

# Android
npx expo run:android

# Apenas o bundler
npx expo start
```

---

## Configuração Android

### Android Studio e SDK

O Android SDK fica em `~/Library/Android/sdk` após instalar o Android Studio. Baixe em:
```
https://developer.android.com/studio
```
Na primeira abertura ele instala o SDK automaticamente. O `ANDROID_HOME` no `.mise.toml` já aponta para esse caminho.

### Primeiro build Android

Antes do primeiro `npx expo run:android`, gere a pasta `android/` com:

```bash
npx expo prebuild --platform android
```

Depois rode:

```bash
npx expo run:android
```

### Fix: `AppTheme` duplicado no `styles.xml`

O `prebuild` pode gerar um `AppTheme` duplicado em `android/app/src/main/res/values/styles.xml`. O conteúdo correto do arquivo é:

```xml
<resources xmlns:tools="http://schemas.android.com/tools">
  <style name="AppTheme" parent="Theme.AppCompat.DayNight.NoActionBar">
    <item name="android:editTextBackground">@drawable/rn_edit_text_material</item>
    <item name="colorPrimary">@color/colorPrimary</item>
    <item name="colorPrimaryDark">@color/colorPrimaryDark</item>
  </style>
</resources>
```

> ⚠️ Remova o bloco `Theme.App.SplashScreen` se o arquivo `splashscreen` não existir em `android/app/src/main/res/drawable/` — caso contrário o build vai falhar com `resource drawable/splashscreen not found`.

---

## Instalando módulos nativos

Sempre use `npx expo install` para garantir versões compatíveis com o SDK 49:

```bash
npx expo install expo-camera
npx expo install expo-location
npx expo install expo-notifications
npx expo install expo-file-system
npx expo install expo-dev-client
```

Após instalar qualquer módulo nativo, reinstale os pods:

```bash
cd ios
bundle exec pod install
cd ..
```

---

## Problemas conhecidos e soluções

### `Variable env.MISE_DATA_DIR not found`
Usar `{{ env.MISE_DATA_DIR }}` no `.mise.toml` não funciona. Use `{{ xdg_data_home }}/mise` no lugar.

### `undefined method present? for nil:NilClass`
O `activesupport` está em versão incompatível. Fixe no `Gemfile`: `gem 'activesupport', '7.0.8'` e rode `bundle update`.

### `Verification checksum was incorrect` (boost)
A URL do JFrog está fora do ar. Aplique o fix do boost descrito acima.

### `get_folly_config` not found
O Expo instalado é incompatível com RN 0.72. Use `npm install expo@49.0.0`.

### `Node.js is outdated`
Atualize o `.mise.toml` para `node = "20.19.4"` e rode `mise install`.

### `React Native requires XCode >= 14.3`
Ocorre ao usar RN 0.73+. Mantenha RN 0.72.1 para compatibilidade com Xcode 14.2.

### `Found item Style/AppTheme more than one time`
O `prebuild` gerou um `AppTheme` duplicado em `android/app/src/main/res/values/styles.xml`. Remova o bloco duplicado deixando apenas um `AppTheme`, conforme descrito na seção de Configuração Android.

### `resource drawable/splashscreen not found`
O `styles.xml` referencia um arquivo de splash screen que não existe. Remova o bloco `Theme.App.SplashScreen` do `styles.xml`.

### `No development build installed`
Rode `npx expo run:android` em vez de `npx expo start` para compilar e instalar o app no emulador pela primeira vez.