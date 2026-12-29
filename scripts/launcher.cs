using System;
using System.Diagnostics;
using System.IO;

namespace LoXoayRubikLauncher
{
    internal static class Program
    {
        [STAThread]
        private static void Main()
        {
            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            string batPath = Path.Combine(baseDir, "CHAY-LO-RUBIK.bat");

            if (!File.Exists(batPath))
            {
                Console.WriteLine("Khong tim thay file CHAY-LO-RUBIK.bat trong thu muc: " + baseDir);
                return;
            }

            ProcessStartInfo psi = new ProcessStartInfo();
            psi.FileName = batPath;
            psi.WorkingDirectory = baseDir;
            psi.UseShellExecute = true;

            try
            {
                Process.Start(psi);
            }
            catch (Exception ex)
            {
                Console.WriteLine("Loi khoi chay: " + ex.Message);
            }
        }
    }
}
