import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:mk/cubit/auth_cubit.dart';
import 'package:mk/cubit/dress_cubit.dart';
import 'package:mk/data/respositry/shop_repo.dart';
import 'package:mk/ui/screens/home_screen.dart';
import 'package:mk/ui/screens/login_screen.dart';


void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();
  runApp(MultiBlocProvider(
    providers: [
      BlocProvider(create: (_) => AuthCubit()),
      BlocProvider(create: (_) => DressCubit(ShopRepository())),
    ],
    child: MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: ThemeData(useMaterial3: true, colorSchemeSeed: Colors.black),
      home: const AuthGate(),
    ),
  ));
}

class AuthGate extends StatelessWidget {
  const AuthGate({super.key});
  @override
  Widget build(BuildContext context) {
    return BlocBuilder<AuthCubit, User?>(
      builder: (context, user) => user == null ? const LoginScreen() : const HomeScreen(),
    );
  }
}