import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import Sidebar from '@/Components/Sidebar';

export default function Index({ rooms }) {
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);

    const { data, setData, post, put, delete: destroy, reset, errors } = useForm({
        room_name: '',
        floor: ''
    });

    const handleEdit = (room) => {
        setIsEditing(true);
        setEditId(room.id);
        setData({
            room_name: room.room_name,
            floor: room.floor
        });
    };

    const cancelEdit = () => {
        setIsEditing(false);
        setEditId(null);
        reset();
    };

    const submitForm = (e) => {
        e.preventDefault();
        if (isEditing) {
            // Mode Update
            put(`/rooms/${editId}`, {
                onSuccess: () => {
                    setIsEditing(false);
                    setEditId(null);
                    reset();
                }
            });
        } else {
            // Mode Tambah
            post('/rooms', {
                onSuccess: () => reset()
            });
        }
    };

    const submitTambah = (e) => {
        e.preventDefault();
        post('/rooms', {
            onSuccess: () => reset()
        });
    };

    const handleHapus = (id) => {
        if (confirm('Apakah Anda yakin ingin menghapus ruangan ini?')) {
            destroy(`/rooms/${id}`);
        }
    };

    return (
        <>
            <Head title="Manajemen Ruangan" />
            <Sidebar />

            <div className="md:ml-[280px] min-h-screen bg-slate-100 p-6">
                <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* FORM (BISA JADI TAMBAH / EDIT) */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit sticky top-6">
                        <h2 className="text-lg font-bold text-slate-800 mb-4">
                            {isEditing ? 'Edit Ruangan' : 'Tambah Ruangan Baru'}
                        </h2>
                        <form onSubmit={submitForm} className="flex flex-col gap-4">
                            <div>
                                <label className="text-xs font-semibold text-slate-600 block mb-1">Nama Ruangan</label>
                                <input 
                                    type="text" 
                                    value={data.room_name}
                                    onChange={e => setData('room_name', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                                {errors.room_name && <p className="text-rose-500 text-[10px] mt-1">{errors.room_name}</p>}
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-600 block mb-1">Lantai</label>
                                <input 
                                    type="text" 
                                    value={data.floor}
                                    onChange={e => setData('floor', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                                {errors.floor && <p className="text-rose-500 text-[10px] mt-1">{errors.floor}</p>}
                            </div>
                            
                            <div className="flex gap-2">
                                <button type="submit" className={`grow text-white font-medium text-sm py-2 rounded-lg transition-all ${isEditing ? 'bg-amber-500 hover:bg-amber-600' : 'bg-blue-600 hover:bg-blue-700'}`}>
                                    {isEditing ? 'Simpan Perubahan' : 'Simpan Ruangan'}
                                </button>
                                {isEditing && (
                                    <button type="button" onClick={cancelEdit} className="px-4 bg-slate-200 text-slate-600 text-sm py-2 rounded-lg hover:bg-slate-300">
                                        Batal
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* TABEL DATA */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                        <h2 className="text-lg font-bold text-slate-800 mb-4">Daftar Ruangan</h2>
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 border-b">
                                <tr>
                                    <th className="p-3">Lantai</th>
                                    <th className="p-3">Nama Ruangan</th>
                                    <th className="p-3 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {rooms.map(room => (
                                    <tr key={room.id} className="hover:bg-slate-50">
                                        <td className="p-3 text-blue-600 font-bold">{room.floor}</td>
                                        <td className="p-3 font-medium">{room.room_name}</td>
                                        <td className="p-3 flex justify-center gap-2">
                                            {/* Tombol Edit */}
                                            <button onClick={() => handleEdit(room)} className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors">
                                                <span className="material-symbols-outlined text-sm">edit</span>
                                            </button>
                                            {/* Tombol Hapus */}
                                            <button 
                                                onClick={() => confirm('Hapus?') && destroy(`/rooms/${room.id}`)}
                                                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                            >
                                                <span className="material-symbols-outlined text-sm">delete</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                </div>
            </div>
        </>
    );
}