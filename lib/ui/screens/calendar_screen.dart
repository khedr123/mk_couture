import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:mk/cubit/dress_cubit.dart';
import 'package:table_calendar/table_calendar.dart';
import '../../data/models/dress_model.dart';

class CalendarScreen extends StatefulWidget {
  const CalendarScreen({super.key});
  @override
  State<CalendarScreen> createState() => _CalendarScreenState();
}

class _CalendarScreenState extends State<CalendarScreen> {
  DateTime _selectedDay = DateTime.now();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("Daily Schedule")),
      body: Column(children: [
        TableCalendar(
          focusedDay: _selectedDay,
          firstDay: DateTime(2024),
          lastDay: DateTime(2030),
          selectedDayPredicate: (day) => isSameDay(_selectedDay, day),
          onDaySelected: (sel, foc) => setState(() => _selectedDay = sel),
        ),
        const Divider(),
        Expanded(
          child: BlocBuilder<DressCubit, DressState>(
            builder: (context, state) => _buildList(),
          ),
        ),
      ]),
    );
  }

  Widget _buildList() {
    final bookings = context.read<DressCubit>().getReservationsForDate(_selectedDay);
    if (bookings.isEmpty) return const Center(child: Text("No reservations today"));

    return ListView.builder(
      itemCount: bookings.length,
      itemBuilder: (context, i) {
        final dressId = bookings[i]['dressId'] as String;
        final dressName = bookings[i]['dressName'] as String;
        final res = bookings[i]['reservation'] as Reservation;
        return ListTile(
          title: Text("$dressName - ${res.name.isEmpty ? 'Unknown Customer' : res.name}"),
          subtitle: Text("Sedr: ${res.sedr} | West: ${res.west} | Hansh: ${res.hansh} | Dra3: ${res.dra3}"),
          leading: const Icon(Icons.event_available),
          trailing: TextButton(
            onPressed: () => _showReservationDetails(res, dressName, dressId),
            child: const Text("View Details"),
          ),
          onTap: () => _showReservationDetails(res, dressName, dressId),
        );
      },
    );
  }

  void _showReservationDetails(Reservation res, String dressName, String dressId) {
    final cubit = context.read<DressCubit>();
    final messenger = ScaffoldMessenger.of(context);
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text("Reservation - $dressName"),
        content: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text("Date: ${res.date}"),
              Text("Customer: ${res.name.isEmpty ? '-' : res.name}"),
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
                  content: const Text("This will remove the booking from this dress."),
                  actions: [
                    TextButton(onPressed: () => Navigator.pop(c2, false), child: const Text("Cancel")),
                    TextButton(onPressed: () => Navigator.pop(c2, true), child: const Text("Delete")),
                  ],
                ),
              );
              if (confirm != true || !ctx.mounted) return;
              Navigator.pop(ctx);
              try {
                await cubit.deleteReservation(dressId, res);
                messenger.showSnackBar(const SnackBar(content: Text("Reservation deleted")));
              } catch (e) {
                messenger.showSnackBar(SnackBar(content: Text("Could not delete: $e")));
              }
            },
            child: const Text("Delete", style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    );
  }
}