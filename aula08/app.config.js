module.exports = ({ config }) => {
  if (process.env.DEMO_APK === 'true') {
    return { ...config, name: 'Hábitos Demo', android: { ...config.android, package: config.android.package + '.demo' } };
  }
  const projectId = process.env.EAS_PROJECT_ID;
  return projectId ? { ...config, extra: { eas: { projectId } } } : config;
};
