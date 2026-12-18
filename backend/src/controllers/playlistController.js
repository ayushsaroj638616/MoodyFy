import Playlist from '../models/Playlist.js';

export const getPlaylists = async (req, res) => {
  try {
    const playlists = await Playlist.find({ user: req.user._id }).populate('songs').sort({ updatedAt: -1 });
    res.json({ success: true, playlists });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPlaylist = async (req, res) => {
  try {
    const { name, description = '', moodTag = 'Mixed', songs = [] } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: 'Playlist name is required.' });
    const gradients = [
      'from-violet-600 via-indigo-600 to-cyan-500',
      'from-fuchsia-500 via-purple-600 to-blue-600',
      'from-rose-500 via-pink-600 to-indigo-600',
      'from-emerald-500 via-teal-600 to-sky-600',
    ];
    const playlist = await Playlist.create({
      user: req.user._id,
      name: name.trim(),
      description,
      moodTag,
      coverGradient: gradients[Math.floor(Math.random() * gradients.length)],
      songs,
    });
    const populated = await Playlist.findById(playlist._id).populate('songs');
    res.status(201).json({ success: true, playlist: populated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePlaylist = async (req, res) => {
  try {
    const deleted = await Playlist.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Playlist not found.' });
    res.json({ success: true, message: 'Playlist deleted.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addSongToPlaylist = async (req, res) => {
  try {
    const { songId } = req.body;
    const playlist = await Playlist.findOne({ _id: req.params.id, user: req.user._id });
    if (!playlist) return res.status(404).json({ message: 'Playlist not found.' });
    if (!playlist.songs.some((id) => id.toString() === songId)) {
      playlist.songs.push(songId);
      await playlist.save();
    }
    const populated = await Playlist.findById(playlist._id).populate('songs');
    res.json({ success: true, playlist: populated, message: 'Song added to playlist!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const removeSongFromPlaylist = async (req, res) => {
  try {
    const { songId } = req.params;
    const playlist = await Playlist.findOne({ _id: req.params.id, user: req.user._id });
    if (!playlist) return res.status(404).json({ message: 'Playlist not found.' });
    playlist.songs = playlist.songs.filter((id) => id.toString() !== songId);
    await playlist.save();
    const populated = await Playlist.findById(playlist._id).populate('songs');
    res.json({ success:true, playlist: populated, message: 'Track removed from playlist.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
