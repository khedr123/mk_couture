import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../cubit/auth_cubit.dart';
import '../screens/calendar_screen.dart';

class MainDrawer extends StatelessWidget {
  const MainDrawer({super.key});
  @override
  Widget build(BuildContext context) {
    return Drawer(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          CircleAvatar(
            radius: 200,
            backgroundColor: Colors.transparent,
            child: ClipOval(
              child: Image.network(
                "https://i.ibb.co/Y7wNJyxw/Whats-App-Image-2026-04-29-at-4-02-49-PM-removebg-preview.png",
                fit: BoxFit.cover,
                width: 200,
                height: 200,
              ),
            ),
          ),
          DrawerHeader(
            child: Center(
              child: Text(
                "MK COUTURE",
                style: TextStyle(
                  fontFamily: "Times New Roman",
                  fontSize: 30,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          ),
          ListTile(
            leading: const Icon(Icons.calendar_month),
            title: const Text("My Reservations"),
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => const CalendarScreen()),
            ),
          ),
          const Spacer(),
          ListTile(
            leading: const Icon(Icons.logout, color: Colors.red),
            title: const Text("Logout"),
            onTap: () => context.read<AuthCubit>().logout(),
          ),
        ],
      ),
    );
  }
}
