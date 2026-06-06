import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../../cubit/dress_cubit.dart';
import '../../data/models/dress_model.dart';

class DetailScreen extends StatelessWidget {
  final String dressId;
  const DetailScreen({super.key, required this.dressId});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("Dress Details")),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _showForm(context),
        child: const Icon(Icons.add),
      ),
      body: BlocBuilder<DressCubit, DressState>(
        builder: (context, state) {
          final dress = state.dresses.firstWhere((d) => d.id == dressId);
          // Header with full image, name and price, then reservations list
          final reservationWidgets = dress.reservations.map((r) {
            return Card(
              child: ListTile(
                title: Text(r.name.isEmpty ? "Unknown Customer" : r.name),
                subtitle: Text(
                  "Date: ${r.date}\nWest: ${r.west} Hansh: ${r.hansh}",
                ),
                trailing: TextButton(
                  onPressed: () => _showReservationDetails(context, r),
                  child: const Text("View Details"),
                ),
                onTap: () => _showReservationDetails(context, r),
              ),
            );
          }).toList();

          return ListView(
            children: [
              SizedBox(
                height: MediaQuery.of(context).size.height * 0.5,
                child: Hero(
                  tag: 'dress_image_${dress.id}',
                  child: InteractiveViewer(
                    panEnabled: true,
                    minScale: 1.0,
                    maxScale: 4.0,
                    child: Center(
                      child: Image.network(
                        dress.imageUrl,
                        width: double.infinity,
                        fit: BoxFit.contain,
                        errorBuilder: (context, error, stackTrace) =>
                            const Icon(Icons.broken_image, size: 80),
                      ),
                    ),
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(12.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      dress.name,
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      dress.price,
                      style: TextStyle(
                        fontSize: 18,
                        color: Theme.of(context).colorScheme.primary,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 10),
                    Text(
                      "${dress.reservations.length} Bookings",
                      style: const TextStyle(color: Colors.grey),
                    ),
                  ],
                ),
              ),
              const Divider(),
              Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12.0,
                  vertical: 6,
                ),
                child: Text(
                  'Reservations',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                    color: Theme.of(context).colorScheme.onSurface,
                  ),
                ),
              ),
              ...reservationWidgets,
              const SizedBox(height: 80),
            ],
          );
        },
      ),
    );
  }

  void _showForm(BuildContext context) {
    final name = TextEditingController(),
        price = TextEditingController(),
        paid = TextEditingController(),
        remaining = TextEditingController(),
        p1 = TextEditingController(),
        p2 = TextEditingController(),
        s = TextEditingController(),
        w = TextEditingController(),
        h = TextEditingController(),
        d = TextEditingController();
    final messenger = ScaffoldMessenger.of(context);
    final cubit = context.read<DressCubit>();
    DateTime? selectedDate;
    var saving = false;

    showDialog(
      context: context,
      barrierDismissible: !saving,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) {
          final dateLabel = selectedDate == null
              ? "Pick booking date *"
              : "Date: ${selectedDate!.year}-${selectedDate!.month}-${selectedDate!.day}";

          return AlertDialog(
            title: const Text("Add Booking"),
            content: SingleChildScrollView(
              child: Column(
                children: [
                  OutlinedButton.icon(
                    onPressed: saving
                        ? null
                        : () async {
                            final today = DateTime.now();
                            final first = DateTime(
                              today.year,
                              today.month,
                              today.day,
                            );
                            final picked = await showDatePicker(
                              context: ctx,
                              initialDate: selectedDate ?? first,
                              firstDate: first,
                              lastDate: DateTime(2030),
                            );
                            if (picked != null) {
                              setDialogState(() => selectedDate = picked);
                            }
                          },
                    icon: const Icon(Icons.calendar_today),
                    label: Text(dateLabel),
                  ),
                  const SizedBox(height: 8),
                  TextField(
                    controller: name,
                    enabled: !saving,
                    decoration: const InputDecoration(labelText: "Name"),
                  ),
                  TextField(
                    controller: price,
                    enabled: !saving,
                    decoration: const InputDecoration(labelText: "Price"),
                    keyboardType: TextInputType.number,
                  ),
                  TextField(
                    controller: paid,
                    enabled: !saving,
                    decoration: const InputDecoration(labelText: "Paid"),
                    keyboardType: TextInputType.number,
                  ),
                  TextField(
                    controller: remaining,
                    enabled: !saving,
                    decoration: const InputDecoration(labelText: "Remaining"),
                    keyboardType: TextInputType.number,
                  ),
                  TextField(
                    controller: p1,
                    enabled: !saving,
                    decoration: const InputDecoration(labelText: "Phone 1"),
                    keyboardType: TextInputType.phone,
                  ),
                  TextField(
                    controller: p2,
                    enabled: !saving,
                    decoration: const InputDecoration(
                      labelText: "Phone 2 (optional)",
                    ),
                    keyboardType: TextInputType.phone,
                  ),
                  TextField(
                    controller: s,
                    enabled: !saving,
                    decoration: const InputDecoration(labelText: "Sedr Size"),
                  ),
                  TextField(
                    controller: w,
                    enabled: !saving,
                    decoration: const InputDecoration(labelText: "West Size"),
                  ),
                  TextField(
                    controller: h,
                    enabled: !saving,
                    decoration: const InputDecoration(labelText: "Hansh Size"),
                  ),
                  TextField(
                    controller: d,
                    enabled: !saving,
                    decoration: const InputDecoration(labelText: "Dra3 Size"),
                  ),
                ],
              ),
            ),
            actions: [
              TextButton(
                onPressed: saving ? null : () => Navigator.pop(ctx),
                child: const Text("Cancel"),
              ),
              ElevatedButton(
                onPressed: saving
                    ? null
                    : () async {
                        if (selectedDate == null) {
                          messenger.showSnackBar(
                            const SnackBar(
                              content: Text("Please pick a booking date first"),
                            ),
                          );
                          return;
                        }

                        setDialogState(() => saving = true);
                        final res = Reservation(
                          date:
                              "${selectedDate!.year}-${selectedDate!.month}-${selectedDate!.day}",
                          name: name.text.trim(),
                          price: price.text.trim(),
                          paid: paid.text.trim(),
                          remaining: remaining.text.trim(),
                          p1: p1.text.trim(),
                          p2: p2.text.trim(),
                          sedr: s.text.trim(),
                          west: w.text.trim(),
                          hansh: h.text.trim(),
                          dra3: d.text.trim(),
                        );

                        try {
                          await cubit.reserve(dressId, res);
                          if (!ctx.mounted) return;
                          Navigator.pop(ctx);
                          messenger.showSnackBar(
                            const SnackBar(content: Text("Reservation saved")),
                          );
                        } catch (e) {
                          if (!ctx.mounted) return;
                          setDialogState(() => saving = false);
                          messenger.showSnackBar(
                            SnackBar(content: Text("Could not save: $e")),
                          );
                        }
                      },
                child: saving
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Text("Save"),
              ),
            ],
          );
        },
      ),
    );
  }

  void _showReservationDetails(BuildContext context, Reservation res) {
    final cubit = context.read<DressCubit>();
    final messenger = ScaffoldMessenger.of(context);
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text("Reservation Details"),
        content: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text("Date: ${res.date}"),
              Text("Customer: ${res.name.isEmpty ? '-' : res.name}"),
              Text("Price: ${res.price.isEmpty ? '-' : res.price}"),
              Text("Paid: ${res.paid.isEmpty ? '-' : res.paid}"),
              Text("Remaining: ${res.remaining.isEmpty ? '-' : res.remaining}"),
              Text("Phone 1: ${res.p1.isEmpty ? '-' : res.p1}"),
              Text("Phone 2: ${res.p2.isEmpty ? '-' : res.p2}"),
              const SizedBox(height: 8),
              Text("Sedr: ${res.sedr.isEmpty ? '-' : res.sedr}"),
              Text("West: ${res.west.isEmpty ? '-' : res.west}"),
              Text("Hansh: ${res.hansh.isEmpty ? '-' : res.hansh}"),
              Text("Dra3: ${res.dra3.isEmpty ? '-' : res.dra3}"),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text("Close"),
          ),
          TextButton(
            onPressed: () async {
              final confirm = await showDialog<bool>(
                context: ctx,
                builder: (c2) => AlertDialog(
                  title: const Text("Delete reservation?"),
                  content: const Text(
                    "This will remove the booking from this dress.",
                  ),
                  actions: [
                    TextButton(
                      onPressed: () => Navigator.pop(c2, false),
                      child: const Text("Cancel"),
                    ),
                    TextButton(
                      onPressed: () => Navigator.pop(c2, true),
                      child: const Text("Delete"),
                    ),
                  ],
                ),
              );
              if (confirm != true || !ctx.mounted) return;
              Navigator.pop(ctx);
              try {
                await cubit.deleteReservation(dressId, res);
                messenger.showSnackBar(
                  const SnackBar(content: Text("Reservation deleted")),
                );
              } catch (e) {
                messenger.showSnackBar(
                  SnackBar(content: Text("Could not delete: $e")),
                );
              }
            },
            child: const Text("Delete", style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    );
  }
}
