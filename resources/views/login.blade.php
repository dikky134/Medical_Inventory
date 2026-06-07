<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login - MedInventory</title>
    @vite(['resources/css/app.css'])
</head>
<body class="bg-slate-100 flex items-center justify-center h-screen font-sans">
    <div class="bg-white p-8 rounded-xl shadow-md w-full max-w-sm border border-slate-200">
        <div class="text-center mb-6">
            <span class="text-4xl">封</span>
            <h2 class="text-2xl font-bold text-slate-800 mt-2">MedInventory</h2>
            <p class="text-sm text-slate-400">Sistem Inventaris Alat Medis</p>
        </div>

        @if(session('error'))
            <div class="bg-red-100 text-red-800 p-3 rounded-lg text-sm mb-4 font-medium">{{ session('error') }}</div>
        @endif

        <form action="{{ route('login.proses') }}" method="POST" class="space-y-4">
            @csrf
            <div>
                <label class="block text-sm font-medium text-slate-600 mb-1">NIP / ID Petugas</label>
                <input type="text" name="id_petugas" class="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="IPSRS-123" required>
            </div>
            <div>
                <label class="block text-sm font-medium text-slate-600 mb-1">Password</label>
                <input type="password" name="password" class="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="••••••••" required>
            </div>
            <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium p-2.5 rounded-lg shadow transition-colors">Masuk Sistem</button>
        </form>
    </div>
</body>
</html>