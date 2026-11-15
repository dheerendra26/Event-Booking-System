const urls = [`${process.env.REACT_APP_BACKEND_URL}/api/wake-up`];

export const warmUpBackend = async () => {
  for (const url of urls) {
    try {
      await fetch(url);
      //   console.log(`Pinged: ${url} - ${res.status}`);
    } catch (err) {
      // console.log(`Failed to reach ${url}:`, err.message);
    }
  }
};
