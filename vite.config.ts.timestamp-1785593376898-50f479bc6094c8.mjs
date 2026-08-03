// vite.config.ts
import { defineConfig } from "file:///C:/Users/DELL/Desktop/Standalone_Attendance/node_modules/vite/dist/node/index.js";
import react from "file:///C:/Users/DELL/Desktop/Standalone_Attendance/node_modules/@vitejs/plugin-react/dist/index.js";
import legacy from "file:///C:/Users/DELL/Desktop/Standalone_Attendance/node_modules/@vitejs/plugin-legacy/dist/index.mjs";
import { VitePWA } from "file:///C:/Users/DELL/Desktop/Standalone_Attendance/node_modules/vite-plugin-pwa/dist/index.js";
import tailwindcss from "file:///C:/Users/DELL/Desktop/Standalone_Attendance/node_modules/tailwindcss/lib/index.js";
import autoprefixer from "file:///C:/Users/DELL/Desktop/Standalone_Attendance/node_modules/autoprefixer/lib/autoprefixer.js";
import fs from "fs";
import path from "path";
var __vite_injected_original_dirname = "C:\\Users\\DELL\\Desktop\\Standalone_Attendance";
var backendProtocol = "http";
try {
  const keyPath = path.join(__vite_injected_original_dirname, "../digital twin/portal/certificates/localhost-key.pem");
  const certPath = path.join(__vite_injected_original_dirname, "../digital twin/portal/certificates/localhost.pem");
  if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    fs.readFileSync(keyPath);
    fs.readFileSync(certPath);
    backendProtocol = "https";
  }
} catch (e) {
}
var vite_config_default = defineConfig({
  plugins: [
    react(),
    legacy({
      targets: ["defaults", "not IE 11"]
    }),
    // ...(process.env.NODE_ENV !== 'production' ? [mkcert({
    //  hosts: ['localhost', 'test.aetheriatechnologies.com', 'attendance.aetheriatechnologies.com']
    // })] : []),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "public",
      filename: "sw.js",
      registerType: "autoUpdate",
      includeAssets: ["favicon.png", "offline.html"],
      injectManifest: {
        maximumFileSizeToCacheInBytes: 5e6
      },
      manifest: {
        name: "Aetheria Presence Attendance",
        short_name: "Aetheria App",
        description: "Commercial Grade Attendance & Tracking System",
        theme_color: "#005AAC",
        background_color: "#ffffff",
        start_url: "/",
        display: "standalone",
        orientation: "portrait",
        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png"
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable"
          }
        ]
      },
      devOptions: {
        enabled: false
      }
    })
  ],
  css: {
    postcss: {
      plugins: [
        tailwindcss,
        autoprefixer
      ]
    }
  },
  server: {
    host: true,
    // Listen on all addresses
    allowedHosts: ["test.aetheriatechnologies.com", "attendance.aetheriatechnologies.com"],
    https: true,
    hmr: true,
    proxy: {
      "/api": {
        target: `${backendProtocol}://127.0.0.1:3001`,
        // Local Backend
        changeOrigin: true,
        secure: false
      },
      "/assets-proxy": {
        target: "https://aetheriatechnologies.com",
        changeOrigin: true,
        rewrite: (path2) => path2.replace(/^\/assets-proxy/, "")
      }
    }
  },
  preview: {
    host: true,
    port: 5174,
    https: true,
    proxy: {
      "/api": {
        target: "https://localhost:3001",
        changeOrigin: true,
        secure: false
      }
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxERUxMXFxcXERlc2t0b3BcXFxcU3RhbmRhbG9uZV9BdHRlbmRhbmNlXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxERUxMXFxcXERlc2t0b3BcXFxcU3RhbmRhbG9uZV9BdHRlbmRhbmNlXFxcXHZpdGUuY29uZmlnLnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9Vc2Vycy9ERUxML0Rlc2t0b3AvU3RhbmRhbG9uZV9BdHRlbmRhbmNlL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSAndml0ZSc7XHJcbmltcG9ydCByZWFjdCBmcm9tICdAdml0ZWpzL3BsdWdpbi1yZWFjdCc7XHJcbmltcG9ydCBsZWdhY3kgZnJvbSAnQHZpdGVqcy9wbHVnaW4tbGVnYWN5JztcclxuaW1wb3J0IHsgVml0ZVBXQSB9IGZyb20gJ3ZpdGUtcGx1Z2luLXB3YSc7XHJcbi8vIGltcG9ydCBta2NlcnQgZnJvbSAndml0ZS1wbHVnaW4tbWtjZXJ0JztcclxuaW1wb3J0IHRhaWx3aW5kY3NzIGZyb20gJ3RhaWx3aW5kY3NzJztcclxuaW1wb3J0IGF1dG9wcmVmaXhlciBmcm9tICdhdXRvcHJlZml4ZXInO1xyXG5pbXBvcnQgZnMgZnJvbSAnZnMnO1xyXG5pbXBvcnQgcGF0aCBmcm9tICdwYXRoJztcclxuXHJcbmxldCBiYWNrZW5kUHJvdG9jb2wgPSAnaHR0cCc7XHJcbnRyeSB7XHJcbiAgY29uc3Qga2V5UGF0aCA9IHBhdGguam9pbihfX2Rpcm5hbWUsIFwiLi4vZGlnaXRhbCB0d2luL3BvcnRhbC9jZXJ0aWZpY2F0ZXMvbG9jYWxob3N0LWtleS5wZW1cIik7XHJcbiAgY29uc3QgY2VydFBhdGggPSBwYXRoLmpvaW4oX19kaXJuYW1lLCBcIi4uL2RpZ2l0YWwgdHdpbi9wb3J0YWwvY2VydGlmaWNhdGVzL2xvY2FsaG9zdC5wZW1cIik7XHJcbiAgaWYgKGZzLmV4aXN0c1N5bmMoa2V5UGF0aCkgJiYgZnMuZXhpc3RzU3luYyhjZXJ0UGF0aCkpIHtcclxuICAgIGZzLnJlYWRGaWxlU3luYyhrZXlQYXRoKTtcclxuICAgIGZzLnJlYWRGaWxlU3luYyhjZXJ0UGF0aCk7XHJcbiAgICBiYWNrZW5kUHJvdG9jb2wgPSAnaHR0cHMnO1xyXG4gIH1cclxufSBjYXRjaCAoZSkge1xyXG4gIC8vIElmIHJlYWRpbmcgZmFpbHMsIGZhbGwgYmFjayB0byBIVFRQLCBleGFjdGx5IGxpa2Ugc2VydmVyLmpzXHJcbn1cclxuXHJcbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XHJcbiAgcGx1Z2luczogW1xyXG4gICAgcmVhY3QoKSxcclxuICAgIGxlZ2FjeSh7XHJcbiAgICAgIHRhcmdldHM6IFsnZGVmYXVsdHMnLCAnbm90IElFIDExJ11cclxuICAgIH0pLFxyXG4gICAgLy8gLi4uKHByb2Nlc3MuZW52Lk5PREVfRU5WICE9PSAncHJvZHVjdGlvbicgPyBbbWtjZXJ0KHtcclxuICAgIC8vICBob3N0czogWydsb2NhbGhvc3QnLCAndGVzdC5hZXRoZXJpYXRlY2hub2xvZ2llcy5jb20nLCAnYXR0ZW5kYW5jZS5hZXRoZXJpYXRlY2hub2xvZ2llcy5jb20nXVxyXG4gICAgLy8gfSldIDogW10pLFxyXG4gICAgVml0ZVBXQSh7XHJcbiAgICAgIHN0cmF0ZWdpZXM6ICdpbmplY3RNYW5pZmVzdCcsXHJcbiAgICAgIHNyY0RpcjogJ3B1YmxpYycsXHJcbiAgICAgIGZpbGVuYW1lOiAnc3cuanMnLFxyXG4gICAgICByZWdpc3RlclR5cGU6ICdhdXRvVXBkYXRlJyxcclxuICAgICAgaW5jbHVkZUFzc2V0czogWydmYXZpY29uLnBuZycsICdvZmZsaW5lLmh0bWwnXSxcclxuICAgICAgaW5qZWN0TWFuaWZlc3Q6IHtcclxuICAgICAgICBtYXhpbXVtRmlsZVNpemVUb0NhY2hlSW5CeXRlczogNTAwMDAwMCxcclxuICAgICAgfSxcclxuICAgICAgbWFuaWZlc3Q6IHtcclxuICAgICAgICBuYW1lOiAnQWV0aGVyaWEgUHJlc2VuY2UgQXR0ZW5kYW5jZScsXHJcbiAgICAgICAgc2hvcnRfbmFtZTogJ0FldGhlcmlhIEFwcCcsXHJcbiAgICAgICAgZGVzY3JpcHRpb246ICdDb21tZXJjaWFsIEdyYWRlIEF0dGVuZGFuY2UgJiBUcmFja2luZyBTeXN0ZW0nLFxyXG4gICAgICAgIHRoZW1lX2NvbG9yOiAnIzAwNUFBQycsXHJcbiAgICAgICAgYmFja2dyb3VuZF9jb2xvcjogJyNmZmZmZmYnLFxyXG4gICAgICAgIHN0YXJ0X3VybDogJy8nLFxyXG4gICAgICAgIGRpc3BsYXk6ICdzdGFuZGFsb25lJyxcclxuICAgICAgICBvcmllbnRhdGlvbjogJ3BvcnRyYWl0JyxcclxuICAgICAgICBpY29uczogW1xyXG4gICAgICAgICAge1xyXG4gICAgICAgICAgICBzcmM6ICcvcHdhLTE5MngxOTIucG5nJyxcclxuICAgICAgICAgICAgc2l6ZXM6ICcxOTJ4MTkyJyxcclxuICAgICAgICAgICAgdHlwZTogJ2ltYWdlL3BuZydcclxuICAgICAgICAgIH0sXHJcbiAgICAgICAgICB7XHJcbiAgICAgICAgICAgIHNyYzogJy9wd2EtNTEyeDUxMi5wbmcnLFxyXG4gICAgICAgICAgICBzaXplczogJzUxMng1MTInLFxyXG4gICAgICAgICAgICB0eXBlOiAnaW1hZ2UvcG5nJ1xyXG4gICAgICAgICAgfSxcclxuICAgICAgICAgIHtcclxuICAgICAgICAgICAgc3JjOiAnL3B3YS01MTJ4NTEyLnBuZycsXHJcbiAgICAgICAgICAgIHNpemVzOiAnNTEyeDUxMicsXHJcbiAgICAgICAgICAgIHR5cGU6ICdpbWFnZS9wbmcnLFxyXG4gICAgICAgICAgICBwdXJwb3NlOiAnYW55IG1hc2thYmxlJ1xyXG4gICAgICAgICAgfVxyXG4gICAgICAgIF1cclxuICAgICAgfSxcclxuICAgICAgZGV2T3B0aW9uczoge1xyXG4gICAgICAgIGVuYWJsZWQ6IGZhbHNlXHJcbiAgICAgIH0sXHJcbiAgICB9KVxyXG4gIF0sXHJcbiAgY3NzOiB7XHJcbiAgICBwb3N0Y3NzOiB7XHJcbiAgICAgIHBsdWdpbnM6IFtcclxuICAgICAgICB0YWlsd2luZGNzcyxcclxuICAgICAgICBhdXRvcHJlZml4ZXIsXHJcbiAgICAgIF0sXHJcbiAgICB9LFxyXG4gIH0sXHJcbiAgc2VydmVyOiB7XHJcbiAgICBob3N0OiB0cnVlLCAvLyBMaXN0ZW4gb24gYWxsIGFkZHJlc3Nlc1xyXG4gICAgYWxsb3dlZEhvc3RzOiBbJ3Rlc3QuYWV0aGVyaWF0ZWNobm9sb2dpZXMuY29tJywgJ2F0dGVuZGFuY2UuYWV0aGVyaWF0ZWNobm9sb2dpZXMuY29tJ10sXHJcbiAgICBodHRwczogdHJ1ZSxcclxuICAgIGhtcjogdHJ1ZSxcclxuICAgIHByb3h5OiB7XHJcbiAgICAgICcvYXBpJzoge1xyXG4gICAgICAgIHRhcmdldDogYCR7YmFja2VuZFByb3RvY29sfTovLzEyNy4wLjAuMTozMDAxYCwgLy8gTG9jYWwgQmFja2VuZFxyXG4gICAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcclxuICAgICAgICBzZWN1cmU6IGZhbHNlLFxyXG4gICAgICB9LFxyXG4gICAgICAnL2Fzc2V0cy1wcm94eSc6IHtcclxuICAgICAgICB0YXJnZXQ6ICdodHRwczovL2FldGhlcmlhdGVjaG5vbG9naWVzLmNvbScsXHJcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlLFxyXG4gICAgICAgIHJld3JpdGU6IChwYXRoKSA9PiBwYXRoLnJlcGxhY2UoL15cXC9hc3NldHMtcHJveHkvLCAnJylcclxuICAgICAgfVxyXG4gICAgfSxcclxuICB9LFxyXG4gIHByZXZpZXc6IHtcclxuICAgIGhvc3Q6IHRydWUsXHJcbiAgICBwb3J0OiA1MTc0LFxyXG4gICAgaHR0cHM6IHRydWUsXHJcbiAgICBwcm94eToge1xyXG4gICAgICAnL2FwaSc6IHtcclxuICAgICAgICB0YXJnZXQ6ICdodHRwczovL2xvY2FsaG9zdDozMDAxJyxcclxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXHJcbiAgICAgICAgc2VjdXJlOiBmYWxzZSxcclxuICAgICAgfSxcclxuICAgIH0sXHJcbiAgfVxyXG59KTtcclxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUE2VCxTQUFTLG9CQUFvQjtBQUMxVixPQUFPLFdBQVc7QUFDbEIsT0FBTyxZQUFZO0FBQ25CLFNBQVMsZUFBZTtBQUV4QixPQUFPLGlCQUFpQjtBQUN4QixPQUFPLGtCQUFrQjtBQUN6QixPQUFPLFFBQVE7QUFDZixPQUFPLFVBQVU7QUFSakIsSUFBTSxtQ0FBbUM7QUFVekMsSUFBSSxrQkFBa0I7QUFDdEIsSUFBSTtBQUNGLFFBQU0sVUFBVSxLQUFLLEtBQUssa0NBQVcsdURBQXVEO0FBQzVGLFFBQU0sV0FBVyxLQUFLLEtBQUssa0NBQVcsbURBQW1EO0FBQ3pGLE1BQUksR0FBRyxXQUFXLE9BQU8sS0FBSyxHQUFHLFdBQVcsUUFBUSxHQUFHO0FBQ3JELE9BQUcsYUFBYSxPQUFPO0FBQ3ZCLE9BQUcsYUFBYSxRQUFRO0FBQ3hCLHNCQUFrQjtBQUFBLEVBQ3BCO0FBQ0YsU0FBUyxHQUFHO0FBRVo7QUFFQSxJQUFPLHNCQUFRLGFBQWE7QUFBQSxFQUMxQixTQUFTO0FBQUEsSUFDUCxNQUFNO0FBQUEsSUFDTixPQUFPO0FBQUEsTUFDTCxTQUFTLENBQUMsWUFBWSxXQUFXO0FBQUEsSUFDbkMsQ0FBQztBQUFBO0FBQUE7QUFBQTtBQUFBLElBSUQsUUFBUTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsY0FBYztBQUFBLE1BQ2QsZUFBZSxDQUFDLGVBQWUsY0FBYztBQUFBLE1BQzdDLGdCQUFnQjtBQUFBLFFBQ2QsK0JBQStCO0FBQUEsTUFDakM7QUFBQSxNQUNBLFVBQVU7QUFBQSxRQUNSLE1BQU07QUFBQSxRQUNOLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxRQUNiLGFBQWE7QUFBQSxRQUNiLGtCQUFrQjtBQUFBLFFBQ2xCLFdBQVc7QUFBQSxRQUNYLFNBQVM7QUFBQSxRQUNULGFBQWE7QUFBQSxRQUNiLE9BQU87QUFBQSxVQUNMO0FBQUEsWUFDRSxLQUFLO0FBQUEsWUFDTCxPQUFPO0FBQUEsWUFDUCxNQUFNO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxZQUNFLEtBQUs7QUFBQSxZQUNMLE9BQU87QUFBQSxZQUNQLE1BQU07QUFBQSxVQUNSO0FBQUEsVUFDQTtBQUFBLFlBQ0UsS0FBSztBQUFBLFlBQ0wsT0FBTztBQUFBLFlBQ1AsTUFBTTtBQUFBLFlBQ04sU0FBUztBQUFBLFVBQ1g7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsWUFBWTtBQUFBLFFBQ1YsU0FBUztBQUFBLE1BQ1g7QUFBQSxJQUNGLENBQUM7QUFBQSxFQUNIO0FBQUEsRUFDQSxLQUFLO0FBQUEsSUFDSCxTQUFTO0FBQUEsTUFDUCxTQUFTO0FBQUEsUUFDUDtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFBQSxFQUNBLFFBQVE7QUFBQSxJQUNOLE1BQU07QUFBQTtBQUFBLElBQ04sY0FBYyxDQUFDLGlDQUFpQyxxQ0FBcUM7QUFBQSxJQUNyRixPQUFPO0FBQUEsSUFDUCxLQUFLO0FBQUEsSUFDTCxPQUFPO0FBQUEsTUFDTCxRQUFRO0FBQUEsUUFDTixRQUFRLEdBQUcsZUFBZTtBQUFBO0FBQUEsUUFDMUIsY0FBYztBQUFBLFFBQ2QsUUFBUTtBQUFBLE1BQ1Y7QUFBQSxNQUNBLGlCQUFpQjtBQUFBLFFBQ2YsUUFBUTtBQUFBLFFBQ1IsY0FBYztBQUFBLFFBQ2QsU0FBUyxDQUFDQSxVQUFTQSxNQUFLLFFBQVEsbUJBQW1CLEVBQUU7QUFBQSxNQUN2RDtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQUEsRUFDQSxTQUFTO0FBQUEsSUFDUCxNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixPQUFPO0FBQUEsSUFDUCxPQUFPO0FBQUEsTUFDTCxRQUFRO0FBQUEsUUFDTixRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsUUFDZCxRQUFRO0FBQUEsTUFDVjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFsicGF0aCJdCn0K
