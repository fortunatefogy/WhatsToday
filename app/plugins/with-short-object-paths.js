const { withAppBuildGradle } = require('expo/config-plugins');

// Windows limits paths to 260 characters and the generated C++ object paths reach 325 here.
// Above this length CMake replaces the folder part with a hash. Too low a value and it cannot shorten them:
// release build folders are 9 characters longer than debug ones.
const ARGUMENT = '-DCMAKE_OBJECT_PATH_MAX=240';

module.exports = (config) =>
  withAppBuildGradle(config, (mod) => {
    if (process.platform === 'win32' && !mod.modResults.contents.includes(ARGUMENT)) {
      const anchor = 'defaultConfig {';
      if (!mod.modResults.contents.includes(anchor)) throw new Error(`"${anchor}" not found in app/build.gradle`);
      mod.modResults.contents = mod.modResults.contents.replace(
        anchor,
        `${anchor}\n        externalNativeBuild { cmake { arguments "${ARGUMENT}" } }`,
      );
    }
    return mod;
  });
