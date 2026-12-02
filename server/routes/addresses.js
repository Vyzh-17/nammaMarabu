const express = require('express');
const { supabaseAdmin } = require('../config/supabase');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('addresses')
      .select('*')
      .eq('customer_id', req.profile.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json({ addresses: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { label = 'Home', recipientName, phone, addressLine1, addressLine2 = '', city, district = '', state, pincode, isDefault = false } = req.body;
    if (!recipientName || !phone || !addressLine1 || !city || !state || !pincode) {
      return res.status(400).json({ error: 'Recipient, phone, address line 1, city, state, and pincode are required.' });
    }

    if (isDefault) {
      await supabaseAdmin.from('addresses').update({ is_default: false }).eq('customer_id', req.profile.id);
    }

    const { data, error } = await supabaseAdmin
      .from('addresses')
      .insert({
        customer_id: req.profile.id,
        label,
        recipient_name: recipientName.trim(),
        phone: phone.trim(),
        address_line1: addressLine1.trim(),
        address_line2: addressLine2.trim(),
        city: city.trim(),
        district: district.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        is_default: Boolean(isDefault),
      })
      .select('*')
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json({ address: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { label, recipientName, phone, addressLine1, addressLine2, city, district, state, pincode, isDefault } = req.body;
    if (isDefault) {
      await supabaseAdmin.from('addresses').update({ is_default: false }).eq('customer_id', req.profile.id);
    }
    const upd = {};
    if (label !== undefined) upd.label = label;
    if (recipientName !== undefined) upd.recipient_name = recipientName;
    if (phone !== undefined) upd.phone = phone;
    if (addressLine1 !== undefined) upd.address_line1 = addressLine1;
    if (addressLine2 !== undefined) upd.address_line2 = addressLine2;
    if (city !== undefined) upd.city = city;
    if (district !== undefined) upd.district = district;
    if (state !== undefined) upd.state = state;
    if (pincode !== undefined) upd.pincode = pincode;
    if (isDefault !== undefined) upd.is_default = Boolean(isDefault);

    const { data, error } = await supabaseAdmin
      .from('addresses')
      .update(upd)
      .eq('id', req.params.id)
      .eq('customer_id', req.profile.id)
      .select('*')
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json({ address: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('addresses')
      .delete()
      .eq('id', req.params.id)
      .eq('customer_id', req.profile.id);
    if (error) return res.status(400).json({ error: error.message });
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
